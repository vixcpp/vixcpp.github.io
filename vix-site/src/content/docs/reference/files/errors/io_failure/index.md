# vix::files::errors::io_failure

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto io_failure = ErrorIdentity::define<"vix.files">(29);
```

A filesystem input/output operation failed.

Identifies an I/O failure when the domain reports this general error identity.

Domain: `vix.files`. Code: `29`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

A native failure without a more specific mapping may use this identity. Keep a general failure path rather than assuming a single native cause.

The POSIX and Windows providers use it as a fallback for several native operations, including positioning and metadata queries. A provider can translate a recognized native condition to a more specific Files identity. This identity alone does not identify the failed native call or its cause; retain the complete `Error` when reporting a failure.

## Example

Handle an unsuccessful position query without assuming every failure has the fallback identity:

```cpp
auto position = file.tell();

if (!position)
{
    if (position.error().identity() == vix::files::errors::io_failure)
    {
        // The provider reported a general positioning failure.
    }

    // Preserve position.error() for reporting or further classification.
}
```

## Source code

- [Errors.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Errors.hpp#L302)
- [FilesPosix.cpp: positioning fallback](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L277)
- [FilesWindows.cpp: positioning fallback](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L311)

## Related documentation

- [Files API reference](/docs/reference/files/)
