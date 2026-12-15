# vix::files::ReadLimit

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [ReadLimit](/docs/reference/files/types/readlimit/)

Declared in `<vix/files/Options.hpp>`

```cpp
class ReadLimit;
```

Defines the maximum number of bytes allowed in a read.

ReadLimit limits the total data accepted by read_all() and read_utf8().

If a file contains more bytes than the configured limit, the operation returns an error instead of silently truncating the content.

ReadLimit::maximum() uses the largest uint64_t value. It does not guarantee that enough memory is available to read files of arbitrary size.


## Public members

- [`ReadLimit`](/docs/reference/files/types/readlimit/constructor/) — Default construction is deleted.
- [`operator=`](/docs/reference/files/types/readlimit/assignment/) — Copy and move assignment are defaulted.
- [`bytes`](/docs/reference/files/types/readlimit/bytes/) — Returns the configured byte limit.
- [`operator==`](/docs/reference/files/types/readlimit/equality/) — Compares two read limits.
- [`maximum`](/docs/reference/files/types/readlimit/maximum/) — Returns the largest representable read limit.

## Source code

- [Options.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Options.hpp#L258)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Reading files](/docs/domains/files/reading-files/)
