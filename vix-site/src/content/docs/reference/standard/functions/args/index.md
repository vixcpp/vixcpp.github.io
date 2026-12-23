# vix::args()

**Header:** `<vix/Args.hpp>` · **Namespace:** `vix`

```cpp
[[nodiscard]] inline Arguments args(int argc, char **argv) noexcept;
```

Returns a borrowed argument view. It does not copy strings or parse options. Invalid metadata terminates.

## Contract

| Aspect | Behavior |
| --- | --- |
| Parameters | `argc` must be nonnegative; `argv` and its entries must satisfy the public `Arguments` construction contract. Ordinary `main()` parameters satisfy it. |
| Return | Borrowed `Arguments` view; `argv[0]` is the program name and is excluded from `size()`. |
| Ownership | No strings or pointer array are copied. The original storage must outlive the view and its returned string views. |
| Failure | Invalid metadata terminates; this function does not return a `Result` or parse options. |
| Thread safety | Concurrent observation requires stable `argv` storage. |

## Example

```cpp
auto arguments = vix::args(argc, argv);
for (std::string_view value : arguments)
{
    // Use this borrowed argument while argv storage remains valid.
}
```

Here `argc` and `argv` are the parameters of `main()`. The range excludes `argv[0]`. See [arguments](/docs/standard/arguments/) for indexing and lifetime rules.

## Source code

- [Args.hpp: public declaration and implementation](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/standard/include/vix/Args.hpp#L136)

## Related documentation

- [Standard overview](/docs/standard/)
- [`Arguments` reference](/docs/reference/standard/types/arguments/)
