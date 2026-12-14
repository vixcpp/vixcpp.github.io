# Getting started

This example creates a text file, reads it back and writes its contents to standard output. It uses the public Files interface in `<vix/files/Files.hpp>`.

You will need a C++20 compiler and a build of Vix that includes Files and Standard. The source-based build below requires CMake 3.23 or later and Ninja.

## A first program

Create a directory for the example and save the following program as `main.cpp`.

```cpp
#include <vix/files/Files.hpp>

#include <iostream>

int main()
{
    using namespace vix::files;

    auto path = Path::from_utf8("hello.txt");
    if (!path)
    {
        std::cerr << path.error().message() << '\n';
        return 1;
    }

    auto written = write_utf8(
        path.value(), "Hello from Vix!\n", WriteOptions::create_new());
    if (!written)
    {
        if (written.error().identity() == errors::already_exists)
            std::cerr << "hello.txt already exists\n";
        else
            std::cerr << written.error().message() << '\n';
        return 1;
    }

    auto content = read_utf8(path.value(), ReadLimit{1024});
    if (!content)
    {
        std::cerr << content.error().message() << '\n';
        return 1;
    }

    std::cout << content.value();
    return 0;
}
```

`Path::from_utf8()` converts the filename into a `Path`. The conversion validates the path text; it does not check whether the file exists. Because `hello.txt` is a relative path, it is resolved against the working directory when the program accesses the filesystem.

`write_utf8()` takes a path, UTF-8 text and a destination policy. `WriteOptions::create_new()` requires the destination to be new. If it already exists, the operation fails rather than replacing its contents. The example uses this policy so that running it again does not overwrite the file created by the first run.

Once the write succeeds, `read_utf8()` opens the file for reading, reads its contents and validates the UTF-8 encoding. `ReadLimit{1024}` allows up to 1024 bytes of content, including the newline. A larger file results in an error rather than a truncated string. The limit is not a bound on the total memory used by the operation.

## Building the example

The following CMake configuration builds Files directly from a Vix source checkout. Save it as `CMakeLists.txt` beside `main.cpp`.

```cmake
cmake_minimum_required(VERSION 3.23)
project(files_example LANGUAGES CXX)

set(VIX_SOURCE_ROOT "" CACHE PATH "Path to the Vix source tree")
add_subdirectory("${VIX_SOURCE_ROOT}/standard" vix-standard)
add_subdirectory("${VIX_SOURCE_ROOT}/domains/files" vix-files)

add_executable(files_example main.cpp)
target_link_libraries(files_example PRIVATE vix::files)
```

The `vix::files` target supplies the required include directories and the dependency on Standard. It also declares the C++20 requirement.

From the example directory, configure and build the program. Replace `/path/to/vix` with the root of your Vix source checkout (the directory containing `standard/` and `domains/`).

```sh
cmake -S . -B build -G Ninja -DVIX_SOURCE_ROOT=/path/to/vix
cmake --build build
```

This build uses the source tree, not an installed SDK.

## Running the program

On Linux, run the executable from a fresh working directory:

```sh
mkdir run
cd run
../build/files_example
```

The program prints:

```text
Hello from Vix!
```

The working directory now contains `hello.txt`, a 16-byte file with the same text and a trailing newline. The program exits with status `0`.

Run the executable again from the same directory:

```sh
../build/files_example
```

This time it writes the following message to standard error and exits with status `1`:

```text
hello.txt already exists
```

The original file remains unchanged. This is an expected operational failure, not a compilation error or a crash. To run the creation example again, use another empty working directory.

## Handling the results

All three operations in the example return a `vix::Result`. Test the result before accessing its value or error. `value()` on a failed result and `error()` on a successful result violate the Result contract and terminate the process.

The example compares `written.error().identity()` with `errors::already_exists` because it wants to handle that condition separately. Use error identities for program decisions and `message()` for diagnostics. The English diagnostic in the example is supplied by the application; it does not depend on the wording of a native error message.

A successful `write_utf8()` means that the data was written and the file was closed successfully. It does not guarantee that the contents will survive a power failure. If writing fails after a new file has been created, that file may remain on disk with incomplete contents. The program does not attempt to remove it automatically.

The example was built and run against the Files and Standard sources on Linux x86-64 with GCC 14.2. Both the initial creation and the existing-destination failure were checked. This does not establish the behavior of every filesystem or target platform.

## Where to go next

[Paths](/docs/domains/files/paths/) explains path construction, conversion and lexical operations. See [Resource ownership](/docs/domains/files/resource-ownership/) for working directly with open files and [Error handling](/docs/domains/files/error-handling/) for the Result contract and error identities.

For larger files, see [Streaming I/O](/docs/domains/files/streaming-io/). For other destination policies, see [Writing files](/docs/domains/files/writing-files/).
