# vix::files::FileType

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Enumerations](/docs/reference/files/enums/)

Declared in `<vix/files/FileInfo.hpp>`

```cpp
enum class FileType
  {
    regular,   ///< A regular file.
    directory, ///< A directory.
    other      ///< Another filesystem object type.
  };
```

Classifies a filesystem object.

Used by FileInfo to identify the general type of a filesystem object.

## Values

- <a id="regular"></a>`FileType::regular` — A regular file. [Source](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/FileInfo.hpp#L38)
- <a id="directory"></a>`FileType::directory` — A directory. [Source](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/FileInfo.hpp#L39)
- <a id="other"></a>`FileType::other` — Another filesystem object type. [Source](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/FileInfo.hpp#L40)

## Source code

- [FileInfo.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/FileInfo.hpp#L36)

## Related documentation

- [Files API reference](/docs/reference/files/)
