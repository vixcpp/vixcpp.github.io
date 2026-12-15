# vix::print()

Declared in `<vix/Print.hpp>`.

```cpp
template <class... Values> bool print(const Values&... values) noexcept;
```

Writes supported values to stdout separated by spaces and followed by a newline. Returns false if this call detects a write failure. It serializes calls through its own mutex and stages output in bounded chunks. Unsupported types fail compilation; output is not automatically flushed at return. Android and WASI are not supported by this header.

## Contract

| Aspect | Behavior |
| --- | --- |
| Parameter | `const Values&...`; each value must match a supported scalar, string, or finite container form. |
| Return | `bool`: true if all bytes were accepted into the C stdout stream without a detected error during this call. |
| Formatting | One space separates top-level values; each call ends with a newline, including a zero-argument call. Nested string elements are escaped and quoted. |
| Failure | A write or nesting-depth failure returns false, possibly after a prefix was written. A POSIX broken pipe retains the process's signal behavior. Unsupported types fail compilation. |
| Ownership | Values are borrowed for the duration of the call; C strings must be valid and terminated. |
| Thread safety | Calls to `vix::print` are serialized with one another; unrelated stdout writers are not coordinated. |
| Platform | This header rejects Android and WASI in the audited source. |

## Example

See the [complete verified example](/docs/standard/input-output/).

## Source code

- [Print.hpp — public declaration and implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Print.hpp)

## Related documentation

- [Standard overview](/docs/standard/)
- [Input error identities](/docs/reference/standard/errors/)
