# vix::files::OpenDisposition

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Enumerations](/docs/reference/files/enums/)

Declared in `<vix/files/Options.hpp>`

```cpp
enum class OpenDisposition
{
    existing,           ///< Open an existing file; fail if missing.
    open_or_create,     ///< Open an existing file or create it if missing.
    create_new,         ///< Create a new file; fail if it already exists.
    truncate_existing,  ///< Open and truncate an existing file.
    create_or_truncate, ///< Create a file or truncate it if it exists.
    append_existing,    ///< Open an existing file for appending.
    append_or_create    ///< Open for appending or create if missing.
};
```

Defines how a file is opened or created.

An OpenDisposition determines what happens when the target file already exists or is missing.

Use OpenOptions to select a disposition together with the required access mode.

## Values

- <a id="existing"></a>`OpenDisposition::existing`: Open an existing file; fail if missing. [Source](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L49)
- <a id="open_or_create"></a>`OpenDisposition::open_or_create`: Open an existing file or create it if missing. [Source](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L50)
- <a id="create_new"></a>`OpenDisposition::create_new`: Create a new file; fail if it already exists. [Source](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L51)
- <a id="truncate_existing"></a>`OpenDisposition::truncate_existing`: Open and truncate an existing file. [Source](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L52)
- <a id="create_or_truncate"></a>`OpenDisposition::create_or_truncate`: Create a file or truncate it if it exists. [Source](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L53)
- <a id="append_existing"></a>`OpenDisposition::append_existing`: Open an existing file for appending. [Source](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L54)
- <a id="append_or_create"></a>`OpenDisposition::append_or_create`: Open for appending or create if missing. [Source](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L55)

## Example

A named factory selects a disposition and compatible access mode:

```cpp
const auto options = vix::files::OpenOptions::append_or_create();

if (options.disposition() == vix::files::OpenDisposition::append_or_create)
{
    // Opening preserves existing content and directs writes to the end.
}
```

[OpenOptions](/docs/reference/files/types/openoptions/) provides the supported combinations.

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L47)

## Related documentation

- [Files API reference](/docs/reference/files/)
