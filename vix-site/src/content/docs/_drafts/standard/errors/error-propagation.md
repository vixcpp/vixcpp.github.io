# Error propagation

A function returning a [`Result<T>`](/docs/standard/results/result/) can fail with an error produced by another function. The caller must decide whether that error is part of its own public contract or whether it belongs to an implementation detail of a lower layer.

[`Error`](/docs/reference/standard/types/Error/) supports both forms of propagation. An error can be returned unchanged, enriched with diagnostic context, or retained as the cause of a new error. The choice determines which identity the next caller observes.

## Preserving an identity

When the lower-level identity is part of the calling contract, return the original error. There is no need to construct another identity simply because the error crosses a function boundary.

The constructors of `Result<T>` accepting an `Error` are implicit. A function can therefore return an error even when its successful value has a different type:

```cpp
if (!result)
    return result.error();
```

This statement is valid inside a function returning a compatible `Result<T>` or `Result<void>`. The failed result's error is copied into the returned result. Its identity, message and context are preserved, and its immutable cause, if present, is shared.

Additional information can be attached without changing the classification:

```cpp
if (!result)
    return result.error().with_context({"operation", "prepare_batch"});
```

This uses the lvalue overload of [`with_context()`](/docs/reference/standard/types/Error/with_context/). The original error is unchanged. The caller can still compare the returned identity against the identity published by the lower-level operation.

## Translating a failure

A library may expose a contract that does not require callers to know how an operation is implemented. For example, an application may expose a configuration-loading operation without making its choice of parser part of the public interface. When the lower-level identity is not part of that interface, construct an error with an identity owned by the higher-level domain and retain the lower-level error as its cause.

The distinction is between the public meaning of the failure and its underlying reason. Changing the parser should not require a change in the recovery code of every caller of the configuration loader.

The following program illustrates both propagation policies. Its identities are defined by the example, not by Standard. It accepts a batch size as input, validates it and prepares a configuration value. The intermediate function preserves the validation identity; the outer function translates it into a configuration-level failure.

```cpp
#include <vix/Error.hpp>
#include <vix/Input.hpp>
#include <vix/Print.hpp>
#include <vix/Result.hpp>
#include <utility>

namespace validation_error
{
    inline constexpr auto invalid_size =
        vix::ErrorIdentity::define<"example.validation">(1);
}

namespace config_error
{
    inline constexpr auto rejected =
        vix::ErrorIdentity::define<"example.config">(1);
}

struct Config
{
    int batch_size;
};

vix::Result<int> validate_size(int size)
{
    if (size < 1 || size > 1024)
        return vix::Error{validation_error::invalid_size,
                          "Batch size must be between 1 and 1024."};

    return size;
}

vix::Result<Config> prepare_config(int size)
{
    auto checked = validate_size(size);
    if (!checked)
        return std::move(checked).error()
            .with_context({"setting", "batch_size"});

    return Config{checked.take()};
}

vix::Result<Config> load_config(int size)
{
    auto prepared = prepare_config(size);
    if (!prepared)
        return vix::Error{config_error::rejected,
                          "Configuration rejected.",
                          std::move(prepared).error()};

    return prepared.take();
}

int main()
{
    auto size = vix::input<int>();
    if (!size)
        return vix::print("Input failed:", size.error().identity().domain(),
                          size.error().identity().code()) ? 2 : 1;

    auto config = load_config(size.value());
    if (config)
        return vix::print("Batch size:", config.value().batch_size) ? 0 : 1;

    const auto& error = config.error();
    if (error.identity() == config_error::rejected)
    {
        if (!vix::print(error.message()))
            return 1;

        if (const auto* cause = error.cause())
        {
            if (!vix::print(cause->message()))
                return 1;
        }

        return 3;
    }

    return 1;
}
```

Save the program as `main.cpp` and run it on a target supporting Input and Print:

```sh
vix run main.cpp
```

Enter `64` followed by a newline. Expected program output:

```text
Batch size: 64
```

Run it again and enter `0`. Expected program output:

```text
Configuration rejected.
Batch size must be between 1 and 1024.
```

The first execution returns zero and the second returns 3. These are application exit statuses, not the numeric codes of the error identities. Output is written to stdout. An invalid input token is handled separately from configuration validation. That branch prints the input error identity because a diagnostic message may be empty.

The caller of `load_config()` handles `config_error::rejected`. The underlying `validation_error::invalid_size` is still available through [`cause()`](/docs/reference/standard/types/Error/cause/), together with its `setting` context. The context belongs to the cause, not to the outer error. Callers need not inspect the cause to recognize the public failure.

## Copying or transferring an error

`Result<T>` and `Result<void>` both provide three overloads of `error()`:

```cpp
[[nodiscard]] Error& error() &;
[[nodiscard]] const Error& error() const &;
[[nodiscard]] Error&& error() &&;
```

Access requires a failed result. Calling `error()` on a successful result terminates the process.

Returning `result.error()` copies the error into the receiving result. Returning `std::move(result).error()` allows the receiving result to move-construct its error instead. The latter is useful when the local result will no longer be used. It does not itself destroy the source result or mark its error as consumed; it provides an rvalue reference to the stored error. Do not rely on the previous diagnostic contents after transferring them.

Unlike `take()`, which transfers a successful value, `error()` is an accessor. A reference obtained from it does not own the error independently of the result. See [Value ownership](/docs/standard/results/value-ownership/) for successful value consumption.

When an intermediate function has no further work to perform, it can return the entire result directly. There is no requirement to inspect and reconstruct each outcome just to pass it to another caller.

## Propagating operations without a value

The same error propagation rules apply when an operation returns `Result<void>`. Success is constructed with `Result<void>::success()`; failure is constructed from an `Error`.

```cpp
#include <vix/Result.hpp>
#include <vix/Error.hpp>
#include <utility>

inline constexpr auto invalid_count =
    vix::ErrorIdentity::define<"example.job">(1);

vix::Result<void> validate_count(int count)
{
    if (count <= 0)
        return vix::Error{invalid_count, "Count must be positive."};

    return vix::Result<void>::success();
}

vix::Result<void> prepare_job(int count)
{
    auto checked = validate_count(count);
    if (!checked)
        return std::move(checked).error()
            .with_context({"operation", "prepare_job"});

    return vix::Result<void>::success();
}
```

The functions above do not print or terminate on an operational failure. The caller decides how to handle the returned result. A failure also does not imply that earlier work has been undone; rollback, cleanup and retry policies belong to the operation or application that defines them.

## Cancellation and other failures

A cancellation-aware operation can return [`Completion<T>`](/docs/standard/completion/completion/), which distinguishes success, failure and cancellation. Converting cancellation to an ordinary error is an application policy, not an implicit behavior of Standard. Preserve cancellation as a distinct outcome when it is part of the calling contract.

Contract violations and allocation exhaustion handled by Standard's termination policy are not propagated as operational errors. Returning `Result<T>` does not make a function a general exception boundary or guarantee that execution can continue after every kind of failure.

## Choosing a public error contract

Publishing a lower-level identity makes that identity part of the interface on which callers may depend. Preserve it when it expresses a failure that callers are expected to recognize and handle. Translate it when the higher-level interface defines a different kind of failure and the lower-level mechanism is not part of that contract.

A library should not replace a precise error with a generic one merely to add a message. Conversely, a library should not require callers to understand its implementation by inspecting an arbitrary chain of causes. Use context for circumstances and causes for underlying failures. The outer identity should be sufficient to interpret the failure according to the documented interface.

Neither context nor a cause chain is automatically logged or redacted. A public service, for example, may return a short error description to its clients while retaining more detailed diagnostic information locally. Avoid exposing private data or relying on diagnostic text as a stable machine-readable protocol.

## See also

- [Error identity](/docs/standard/errors/error-identity/) — defining and comparing identities.
- [Context and causes](/docs/standard/errors/context-and-causes/) — ownership and diagnostic information.
- [Results](/docs/standard/results/) — successful values and operational failures.
- [Completion](/docs/standard/completion/) — cancellation-aware outcomes.
