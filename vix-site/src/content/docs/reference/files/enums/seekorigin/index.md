# vix::files::SeekOrigin

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Enumerations](/docs/reference/files/enums/)

Declared in `<vix/files/Options.hpp>`

```cpp
enum class SeekOrigin
{
    begin,   ///< Offset relative to the beginning of the file.
    current, ///< Offset relative to the current file position.
    end      ///< Offset relative to the end of the file.
};
```

Defines the reference position for file seeking.

## Values

- <a id="begin"></a>`SeekOrigin::begin`: Offset relative to the beginning of the file. [Source](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L65)
- <a id="current"></a>`SeekOrigin::current`: Offset relative to the current file position. [Source](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L66)
- <a id="end"></a>`SeekOrigin::end`: Offset relative to the end of the file. [Source](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L67)

## Example

Check the resulting position when seeking within an open file:

```cpp
auto positioned = file.seek(0, vix::files::SeekOrigin::begin);

if (positioned)
{
    const auto offset = positioned.value();
    // offset is the resulting position, measured from the file start.
}
```

See [File::seek()](/docs/reference/files/types/file/seek/) for invalid offsets and operating system failures.

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L63)

## Related documentation

- [Files API reference](/docs/reference/files/)
