# vix::files::WriteOptions::WriteOptions

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [WriteOptions](/docs/reference/files/types/writeoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
WriteOptions() = delete;

WriteOptions(const WriteOptions &) = default;

WriteOptions(WriteOptions &&) noexcept = default;
```

Default construction is deleted. Copy and move construction are defaulted and preserve the `WriteOptions` policy value; constructing or copying an option does not access the filesystem.

Use a named factory to select a destination policy. The object owns only that value, not a file or path. After a move, assign a new value to the source before relying on its policy.

## Example

```cpp
auto original = vix::files::WriteOptions::create_new();
vix::files::WriteOptions copy{original};
```

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Options.hpp#L331)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Writing files](/docs/domains/files/writing-files/)
- [`WriteOptions`](/docs/reference/files/types/writeoptions/)
