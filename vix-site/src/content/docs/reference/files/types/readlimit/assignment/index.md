# vix::files::ReadLimit::operator=

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [ReadLimit](/docs/reference/files/types/readlimit/)

Declared in `<vix/files/Options.hpp>`

```cpp
ReadLimit &operator=(const ReadLimit &) = default;

ReadLimit &operator=(ReadLimit &&) noexcept = default;
```

Copy and move assignment are defaulted. Both replace the stored byte count, return a reference to the assigned object, and perform no filesystem access. Synchronize assignment with other accesses to the same `ReadLimit` object.

## Example

```cpp
vix::files::ReadLimit limit{4096};
limit = vix::files::ReadLimit{8192};
```

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L274)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Reading files](/docs/domains/files/reading-files/)
- [`ReadLimit`](/docs/reference/files/types/readlimit/)
