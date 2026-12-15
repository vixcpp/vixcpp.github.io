# vix::files::errors::interrupted

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto interrupted = ErrorIdentity::define<"vix.files">(27);
```

A filesystem operation was interrupted.

This identity does not represent Vix cancellation completion.

Domain: `vix.files`. Code: `27`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

A native operation was interrupted. Files does not automatically retry POSIX reads or writes; decide at the individual operation boundary whether retrying is safe.

An interrupted native call may be translated to this identity by the POSIX provider. The Windows provider does not establish an equivalent mapping for every operation. An operation-specific fallback may be reported instead.

Native translations for this revision are linked below. Other native failures can use an operation-specific fallback identity.

## Example

Inspect one read operation before deciding whether to retry it:

```cpp
auto received = file.read_some(buffer);

if (!received && received.error().identity() == vix::files::errors::interrupted)
{
    // Decide whether a new read is appropriate for this workflow.
}
```

Do not treat this identity as confirmation that a larger multi-operation workflow had no side effects.

## Source code

- [Errors.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Errors.hpp#L285)
- [FilesPosix.cpp: Posix translation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L59)
- [FilesPosix.cpp: read and write calls](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L252)

## Related documentation

- [Files API reference](/docs/reference/files/)
