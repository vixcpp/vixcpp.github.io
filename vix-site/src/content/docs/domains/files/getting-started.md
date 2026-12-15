# Getting started

This program creates a file, reads it back and prints its contents. Run it in a new directory so that the path belongs to the example.

## First program

Save this as `main.cpp`:

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

#include <cstdio>
#include <string_view>

bool report(std::string_view message)
{
    return std::fwrite(message.data(), 1, message.size(), stderr) == message.size() &&
           std::fputc('\n', stderr) != EOF;
}

int main()
{
    using namespace vix::files;

    auto path = Path::from_utf8("hello.txt");
    if (!path)
    {
        report(path.error().message());
        return 1;
    }

    auto written = write_utf8(path.value(), "Hello from Vix!", WriteOptions::create_new());
    if (!written)
    {
        if (written.error().identity() == errors::already_exists)
        {
            report("hello.txt already exists");
        }
        else
        {
            report(written.error().message());
        }
        return 1;
    }

    auto content = read_utf8(path.value(), ReadLimit{1024});
    if (!content)
    {
        report(content.error().message());
        return 1;
    }

    return vix::print(content.value()) ? 0 : 1;
}
```

```console
$ vix main.cpp
Hello from Vix!
```

[`Path::from_utf8()`](/docs/reference/files/types/path/from_utf8/) validates the UTF-8 spelling; it does not access the filesystem. The relative path is resolved against the process working directory when an operation uses it. [`WriteOptions::create_new()`](/docs/reference/files/types/writeoptions/create_new/) constructs an exclusive creation policy. [`write_utf8()`](/docs/reference/files/functions/write_utf8/) applies that policy and checks the close result after writing. [`read_utf8()`](/docs/reference/files/functions/read_utf8/) accepts at most 1024 bytes, validates the content and returns a string. The read limit does not bound total process memory.

The program uses [`vix::print()`](/docs/standard/input-output/) for stdout and keeps diagnostics on stderr. It checks `print()` because output can fail. `Print.hpp` is unavailable on Android and WASI in the audited Standard headers; applications for those targets must use an available output interface.

## Run with the native Toolchain

The transcript above uses direct source execution with the installed CLI. It shows program stdout; on an uncached run the Toolchain may also print compilation progress to stderr. The first successful run leaves `hello.txt` containing the 15 UTF-8 bytes of that text. A second run reports `hello.txt already exists` on stderr and exits with status one. It does not replace the file. Use a fresh example directory to repeat the successful creation path.

The native command uses the installed Vix SDK. Its Files library must be present and compatible with the CLI. The source revision documented here and a locally installed SDK can differ; [Platform support](/docs/domains/files/platform-support/) explains that distinction. See the [standalone source workflow](/learn/first-program/) and [project workflow](/learn/first-project/) for other build modes.

## Use Files in a native project

For a project containing the same `main.cpp`, place this verified format-1 manifest beside it as `vix.toml`:

```toml
format = 1

[project]
name = "files-intro"
cxx-standard = "c++20"

[[targets]]
name = "files-intro"
kind = "executable"
sources = ["main.cpp"]

[targets.sdk]
private = ["Files"]
```

The `Files` SDK component supplies the Files headers and library with its Standard dependency. Run `vix build` to produce the executable, then `vix run` to build if needed and execute it. The example still uses exclusive creation, so run the project in a directory where `hello.txt` is absent. Tests are declared separately in `vix.toml` and run with [`vix test`](/docs/toolchain/commands/test/); the example above does not declare one. The [manifest reference](/docs/toolchain/manifests/vix-toml/) defines the fields and target relationships.

## Handle each result

Each Files operation in this example returns a [`vix::Result`](/docs/standard/results-errors/). Check it before calling `value()` or `error()`. The comparison with [`errors::already_exists`](/docs/reference/files/errors/already_exists/) is a recovery decision; diagnostic message wording is not a stable identity. A successful write means the bytes were transferred and closing succeeded. It does not establish power-failure durability. If writing fails after creation, a partial file can remain.

Continue with [Paths](/docs/domains/files/paths/), [Resource ownership](/docs/domains/files/resource-ownership/), [Error handling](/docs/domains/files/error-handling/) and the [Files API reference](/docs/reference/files/).

## Source code

- [Files.hpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Files.hpp) declares the operations used in this program.
- [FilesCommon.cpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesCommon.cpp) implements the common UTF-8 read and write paths.

## Related documentation

- [Paths](/docs/domains/files/paths/) explains path construction.
- [Resource ownership](/docs/domains/files/resource-ownership/) explains the handles returned by other operations.
