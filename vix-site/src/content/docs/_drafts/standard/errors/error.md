# Error

An [`Error`](/docs/reference/standard/types/Error/) describes an operational failure. It is a value type declared in `<vix/Error.hpp>`. Every error has an [`ErrorIdentity`](/docs/reference/standard/types/ErrorIdentity/); a diagnostic message, an underlying cause and additional context are optional.

An error does not represent successful execution. Operations that can either succeed or fail normally return a [`Result<T>`](/docs/standard/results/result/). Constructing an `Error` does not throw that error, print a diagnostic or terminate the program simply because a failure has occurred.

## Constructing an error

The identity is required at construction. `Error` has no default constructor.

```cpp
#include <vix/Error.hpp>

inline constexpr auto invalid_setting =
    vix::ErrorIdentity::define<"example.config">(1);

int main()
{
    const vix::Error error{invalid_setting};
    return error.identity() == invalid_setting ? 0 : 1;
}
```

The constructors accept the following combinations:

| Arguments | Contents of the resulting error |
| :--- | :--- |
| `ErrorIdentity identity` | Identity only |
| `ErrorIdentity identity, std::string message` | Identity and message |
| `ErrorIdentity identity, Error cause` | Identity and underlying error |
| `ErrorIdentity identity, std::string message, Error cause` | Identity, message and underlying error |

The identity-only constructor is `explicit` and `noexcept`. The other constructors take their message or cause by value. All four initially produce an empty context sequence. A message supplied as an empty string is treated as absent by `has_message()`.

The identity belongs to the domain reporting the failure. The message describes the particular occurrence and may include information that would not be appropriate in the stable identity itself.

## Observing an error

The following members provide read-only access to the error's contents. None of these observers allocates diagnostic storage.

| Member | Return type |
| :--- | :--- |
| [`identity()`](/docs/reference/standard/types/Error/identity/) | `const ErrorIdentity&` |
| [`message()`](/docs/reference/standard/types/Error/message/) | `std::string_view` |
| [`has_message()`](/docs/reference/standard/types/Error/has_message/) | `bool` |
| [`cause()`](/docs/reference/standard/types/Error/cause/) | `const Error*` |
| [`has_cause()`](/docs/reference/standard/types/Error/has_cause/) | `bool` |
| [`contexts()`](/docs/reference/standard/types/Error/contexts/) | `std::span<const Context>` |

All six observers are `const` and `noexcept`. `identity()` is also `constexpr`. An absent message is observed as an empty view, an absent cause as a null pointer and absent context as an empty span. No special error identity represents any of these absences.

Use `identity()` to select recovery behavior. `message()` and `contexts()` are intended for diagnostics; changing them need not change the meaning of the failure. `Error` does not define an equality operator comparing entire errors. Compare their identities if the question is whether they represent the same kind of failure.

## Message ownership

The message is stored in an owning `std::string`. The caller can therefore construct an error from a local string and return the error after that string has been destroyed.

```cpp
vix::Error make_error()
{
    std::string message = "Invalid configuration setting.";
    return vix::Error{invalid_setting, std::move(message)};
}
```

This excerpt uses the identity defined above and requires `<string>` and `<utility>`.

By contrast, `message()` returns a non-owning view into the stored string. Copy the text into a separate `std::string` if it must be retained independently of the error. A view obtained from a temporary error does not extend the lifetime of its message.

The same distinction applies to `contexts()` and `cause()`: the error retains the diagnostic data, but the returned span and pointer do not own it. Do not retain these observations after the providing error is destroyed, moved from or assigned a different value. A reference returned by `identity()` is likewise tied to the object; copy the identity if an independent value is required.

## Copying and moving

`Error` supports copy construction, move construction, copy assignment and move assignment. Copying preserves the identity and copies the message and context entries. A cause is held through shared immutable ownership, so copying an error does not recursively duplicate its cause chain.

The move constructor and move assignment operator are `noexcept`. After a move, the original object can be destroyed or assigned a new value. Do not depend on its previous message, context or cause remaining available. There is no consumed-error state analogous to a value consumed through `Result::take()`.

[`with_context()`](/docs/reference/standard/types/Error/with_context/) has two overloads. On a const lvalue it creates an enriched copy, leaving the original unchanged. On an rvalue it appends the context and returns the enriched value by moving it. The latter is useful when returning a newly constructed error without first creating an independent copy of its diagnostic data.

The following program copies and enriches an error, then observes both values. It uses application-defined identities rather than predefined Standard errors.

```cpp
#include <vix/Error.hpp>
#include <vix/Print.hpp>
#include <utility>

inline constexpr auto missing_setting =
    vix::ErrorIdentity::define<"example.config">(1);

inline constexpr auto load_failed =
    vix::ErrorIdentity::define<"example.application">(1);

int main()
{
    const vix::Error cause{missing_setting, "Missing setting."};
    const vix::Error original{load_failed, "Cannot load configuration.", cause};

    auto detailed = original.with_context({"setting", "batch_size"});
    auto final_error = std::move(detailed).with_context({"operation", "startup"});

    if (!original.contexts().empty() || final_error.contexts().size() != 2)
        return 1;

    if (final_error.identity() != original.identity() ||
        final_error.cause() != original.cause())
        return 1;

    if (!vix::print(final_error.message()))
        return 1;

    for (const auto& context : final_error.contexts())
    {
        if (!vix::print(context.key, context.value))
            return 1;
    }

    if (const auto* underlying = final_error.cause())
        return vix::print(underlying->message()) ? 0 : 1;

    return 1;
}
```

Save the program as `main.cpp` and run it with Vix:

```sh
vix run main.cpp
```

Expected output:

```text
Cannot load configuration.
setting batch_size
operation startup
Missing setting.
```

Both errors retain the same immutable underlying cause. Only the enriched error has the two context entries. The example uses stdout and requires a platform on which [Print](/docs/standard/input-output/print/) is available.

For the meaning of context entries and the construction of cause chains, see [Context and causes](/docs/standard/errors/context-and-causes/).

## Concurrent observation

The public contract permits concurrent const observation of immutable errors. Several threads may read the same error while its contents remain unchanged. The immutable cause can also be shared by independently owned copies of an error.

This does not permit one thread to move from or assign an error while another thread reads it. Such accesses require external synchronization. A borrowed message view or context span must remain valid throughout its use, including any use by another thread. Const observation does not keep the original object's storage alive.

## Allocation and resource use

An identity-only error does not require diagnostic heap storage in the implementation. Messages, context entries and causes may require allocations. Copying a message or context sequence can allocate even though the identity itself is inexpensive to copy. Constructing a cause allocates shared storage for another error; subsequent copies share that storage.

Standard does not specify a maximum diagnostic message length, a maximum context count or a maximum cause-chain depth for `Error`. Applications that collect diagnostic data from external inputs should impose limits appropriate to their own memory and logging requirements.

Allocation exhaustion in Vix-controlled diagnostic operations is subject to Standard's termination policy, not returned as an operational `Error`. In an exception-enabled build the internal allocation wrapper catches `std::bad_alloc` and calls `std::terminate()`. In a build without exceptions it invokes the allocation operation directly; the exact failure mechanism then depends on the allocation environment. Allocations performed by the caller, including construction of a `std::string` argument before entering the constructor, follow ordinary C++ rules.

Destroying an error releases its owned message and context storage and its share of the cause. The cause is retained for as long as an owning error still holds it. The public interface exposes no owning handle to the cause and provides no serialization or logging mechanism. Applications are responsible for deciding which diagnostic information to disclose.

## See also

- [Error identity](/docs/standard/errors/error-identity/) — defining and comparing stable identities.
- [Context and causes](/docs/standard/errors/context-and-causes/) — attaching diagnostic information.
- [Error propagation](/docs/standard/errors/error-propagation/) — preserving and translating failures.
- [Result](/docs/standard/results/result/) — returning a value or an error.
- [Error API reference](/docs/reference/standard/types/Error/) — constructors and member declarations.
