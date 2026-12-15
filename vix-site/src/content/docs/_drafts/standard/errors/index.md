# Errors

An operation can fail even when its caller has satisfied every precondition. A file may be absent, a device may reject a write, or input may not represent the requested value. These are operational failures. The program may be able to recover from them, choose another operation or report them to its caller.

Standard represents an operational failure with [`Error`](/docs/standard/errors/error/). The kind of failure is identified by an [`ErrorIdentity`](/docs/standard/errors/error-identity/). Operations returning an error as part of their normal contract use [`Result<T>`](/docs/standard/results/result/) or, when cancellation is a separate possible outcome, [`Completion<T>`](/docs/standard/completion/completion/).

## Error identity

An identity consists of a domain string and a non-zero `std::uint32_t` code. Codes are local to their domain: code 1 in one domain need not have the same meaning as code 1 in another.

Libraries and applications define their own identities at compile time:

```cpp
#include <vix/ErrorIdentity.hpp>

inline constexpr auto invalid_batch_size =
    vix::ErrorIdentity::define<"example.config">(1);
```

The identity above belongs to the example application; it is not a predefined Standard error. Standard does not maintain a global registry that prevents two independent libraries from defining the same domain and code. The owner of a domain must assign codes consistently. Once published, an identity's domain, code and meaning must remain stable.

Compare identities when deciding how to handle a failure. The diagnostic message may be revised or omitted without changing the identity. See [Error identity](/docs/standard/errors/error-identity/) for definition, comparison and lifetime rules.

## Reporting a failure

An `Error` always contains an identity. A diagnostic message, a cause and additional context are optional. An error does not represent success, so there is no default constructor or success identity.

The following program defines an application-level validation operation. A batch size outside the accepted range is an operational failure here because the value is treated as configuration input, not as a precondition of the function.

```cpp
#include <vix/Error.hpp>
#include <vix/Print.hpp>
#include <vix/Result.hpp>

namespace config_error
{
    inline constexpr auto invalid_batch_size =
        vix::ErrorIdentity::define<"example.config">(1);
}

vix::Result<int> validate_batch_size(int size)
{
    if (size < 1 || size > 1024)
    {
        return vix::Error{
            config_error::invalid_batch_size,
            "Batch size must be between 1 and 1024."
        }.with_context({"setting", "batch_size"});
    }

    return size;
}

int main()
{
    const auto result = validate_batch_size(0);

    if (!result)
    {
        const auto& error = result.error();

        if (error.identity() == config_error::invalid_batch_size)
            return vix::print(error.message()) ? 2 : 1;

        return 1;
    }

    return vix::print("Batch size:", result.value()) ? 0 : 1;
}
```

Save the program as `main.cpp` and run it:

```sh
vix run main.cpp
```

Expected output:

```text
Batch size must be between 1 and 1024.
```

The program returns application exit status 2 when this message is written successfully. Replacing the argument of `validate_batch_size()` with `64` takes the success branch instead. The program uses `print()` for illustration; its output is written to stdout, not stderr. The example requires a target on which [Print](/docs/standard/input-output/print/) is available.

The error code `1` and the application exit status `2` are independent. Neither is a compiler or toolchain diagnostic code. A failed `Result` is an ordinary return from a function; it does not itself print a message or terminate the process.

## Context and causes

Context describes circumstances surrounding an error. In the preceding example, the `setting` entry identifies the configuration field being validated. Adding context with `with_context()` preserves the error's identity and any existing cause. Standard does not prescribe universal context keys.

A cause is another `Error` retained by the current error. It is useful when translating a failure between abstraction layers. For instance, a configuration loader can report its own loading failure while preserving an underlying Files error as its cause. The outer identity describes the failure at the configuration layer; the cause retains information about the lower-level failure.

When the lower-level identity is already part of the caller's contract, propagate it rather than replacing it unnecessarily. See [Context and causes](/docs/standard/errors/context-and-causes/) and [Error propagation](/docs/standard/errors/error-propagation/).

## Operational failures and contract violations

The error model does not turn every abnormal condition into an `Error`. A caller must check the state of a `Result` before accessing its payload. Calling `value()` on a failed result, calling `error()` on a successful result or accessing a consumed successful value violates the contract. In the current implementation these violations call `std::terminate()`. They do not return another error.

The distinction depends on the operation's contract. Rejecting malformed external input can be a normal operational failure, whereas violating a precondition of a low-level primitive is a programming fault. Standard does not expose a stable public mechanism for recovering from those faults.

Allocation exhaustion in Vix-controlled diagnostic operations, such as copying an error's diagnostic storage or adding context, is also terminal under Standard's allocation policy. Allocations performed by callers before entering the API follow ordinary C++ rules. The use of `Result` does not make arbitrary application code or stored value types exception-free.

Cancellation is a separate terminal outcome in `Completion`; a cancellation request is not an error identity supplied by Standard. An application should not treat every cancelled operation as an operational failure.

## Handling errors in an application

An error reports the failure of an operation, not a guarantee that the application's state is unchanged. A failed file write, for example, may have already modified the destination. Consult the contract of the operation before retrying, discarding partial work or choosing an alternative.

Diagnostic information is intended to help explain failures. It may contain paths, configuration values or other details that should not be disclosed to every consumer. The application decides where diagnostics are written and what information is appropriate to expose. Standard's `Error` type does not automatically log, redact or serialize its contents.

## Further reading

- [Error identity](/docs/standard/errors/error-identity/) — defining and comparing identities.
- [Error](/docs/standard/errors/error/) — construction, observation and value semantics.
- [Context and causes](/docs/standard/errors/context-and-causes/) — additional diagnostic information and underlying failures.
- [Error propagation](/docs/standard/errors/error-propagation/) — preserving and translating errors across layers.
- [Results](/docs/standard/results/) — representing successful and failed operation outcomes.
- [Contracts](/docs/standard/contracts/) — preconditions and terminal failures.
- [Standard API reference](/docs/reference/standard/) — public declarations.
