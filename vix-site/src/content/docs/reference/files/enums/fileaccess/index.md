# vix::files::FileAccess

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Enumerations](/docs/reference/files/enums/)

Declared in `<vix/files/Options.hpp>`

```cpp
enum class FileAccess
{
    read,      ///< Allow reading from the file.
    write,     ///< Allow writing to the file.
    read_write ///< Allow both reading and writing.
};
```

Defines the permitted operations on an opened file.

## Values

- <a id="read"></a>`FileAccess::read`: Allow reading from the file. [Source](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L30)
- <a id="write"></a>`FileAccess::write`: Allow writing to the file. [Source](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L31)
- <a id="read_write"></a>`FileAccess::read_write`: Allow both reading and writing. [Source](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L32)

## Example

Access and opening behavior are separate choices:

```cpp
const auto options = vix::files::OpenOptions::existing(
    vix::files::FileAccess::read);

// open(path, options) will request read access to an existing file.
```

The [OpenOptions](/docs/reference/files/types/openoptions/) factory combines this value with an opening disposition.

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L28)

## Related documentation

- [Files API reference](/docs/reference/files/)
