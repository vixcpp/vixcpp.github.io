## Getting started {#getting-started}

Create a new working directory for this example. The program writes a file, reads it back and prints its contents. It uses exclusive creation, so an existing file is never overwritten.

<a id="getting-started--first-program"></a><a id="getting-started--run-with-the-native-toolchain"></a>
### Write and read a file {#getting-started--write-and-read-a-file}

Save this complete program as **main.cpp**. Run it with [direct source execution](/docs/toolchain/commands/run/):

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

int main()
{
    using namespace vix::files;

    auto path = Path::from_utf8("hello.txt");
    if (!path)
    {
        return 1;
    }

    auto written = write_utf8(path.value(), "Hello from Vix!", WriteOptions::create_new());
    if (!written)
    {
        return 2;
    }

    auto content = read_utf8(path.value(), ReadLimit{1024});
    if (!content)
    {
        return 3;
    }

    return vix::print(content.value()) ? 0 : 4;
}
```

```console
$ vix main.cpp
Hello from Vix!
```

The successful run creates **hello.txt** with exactly this content (15 UTF-8 bytes, without a trailing newline):

```text
Hello from Vix!
```

[Path::from_utf8()](/docs/reference/files/types/path/from_utf8/) validates the path spelling. [WriteOptions::create_new()](/docs/reference/files/types/writeoptions/create_new/) selects exclusive creation; [write_utf8()](/docs/reference/files/functions/write_utf8/) applies it. [read_utf8()](/docs/reference/files/functions/read_utf8/) accepts up to 1024 content bytes and validates UTF-8. [vix::print()](/docs/reference/standard/functions/print/) writes the returned text to standard output.

### Run it again {#getting-started--run-it-again}

The same file now exists. A second run takes the failure branch and leaves its contents unchanged:

```console
$ vix main.cpp
program exited with status 2
```

The diagnostic is from the Vix CLI after the program returns 2. The program itself does not print an error message. To repeat the successful run, use a fresh example directory or remove only this example's **hello.txt** after checking its contents. On Linux and macOS, inspect it with `cat hello.txt`; on Windows PowerShell, use `Get-Content hello.txt`. Initial compilation may add separate, variable Toolchain progress messages.

<a id="getting-started--handle-each-result"></a>
For a useful application diagnostic, inspect the failed [Result](/docs/reference/standard/types/result/) and compare its [ErrorIdentity](/docs/reference/standard/types/erroridentity/) with [already_exists](/docs/reference/files/errors/already_exists/). [Error handling](/docs/domains/files/#error-handling) develops this without comparing message text. A failed write may have partial filesystem effects; exclusive creation prevents replacement of a pre-existing destination, but does not make every failure transactional.

<a id="getting-started--use-files-in-a-native-project"></a>
### Use a native project {#getting-started--use-a-native-project}

Place the same **main.cpp** beside this **vix.toml**:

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

The executable uses Files internally, so `targets.sdk.private` selects its SDK component. Files brings its public Standard dependency. A library that exposes Files types in its public interface may instead need `targets.sdk.public`. See the [manifest reference](/docs/toolchain/manifests/vix-toml/#field-targets-sdk) and [build system guide](/docs/toolchain/build-system/).

Use [vix build](/docs/toolchain/commands/build/) to build the target, then [vix run](/docs/toolchain/commands/run/) in a project directory where **hello.txt** is absent:

```bash
vix build
vix run
```

The verified `vix run` program output is:

```text
Hello from Vix!
```

Build and link progress is environment-dependent and may appear separately. The run creates the same **hello.txt**. The [project tutorial](/learn/first-project/) explains generated artifacts and the native workflow; [Paths](/docs/domains/files/#paths) and [resource ownership](/docs/domains/files/#resource-ownership) continue the Files model.

`vix::print` is unavailable for Android and WASI targets in Vix 3.0.2; the Files operations themselves have a separate [platform support](/docs/domains/files/#platform-support) boundary.

<a id="getting-started--source-code"></a><a id="getting-started--related-documentation"></a>
