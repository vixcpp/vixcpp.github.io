# vix::print()

**Header:** `<vix/Print.hpp>` · **Namespace:** `vix`

```cpp
template <typename... Values>
bool print(const Values &...values) noexcept;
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

```cpp
bool written = vix::print("count:", 3);
if (!written)
{
    // The call detected an output failure; some prefix may have been written.
}
```

This fragment writes to the current process's standard output. `true` does not prove that a downstream consumer received the bytes. See [input and output](/docs/standard/input-output/) for formatting behavior.

## Source code

- [Print.hpp: public declaration and implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Print.hpp#L267)

## Related documentation

- [Standard overview](/docs/standard/)
- [Input and output](/docs/standard/input-output/)
