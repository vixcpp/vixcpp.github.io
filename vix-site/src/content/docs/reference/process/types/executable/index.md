# vix::process::Executable

**Header:** `<vix/process/Executable.hpp>` · **Namespace:** `vix::process`

An owning, reusable executable selection. It does not launch or inspect a program.

## Declaration

Public interface excerpt; private configuration state is omitted.

```cpp
class Executable
{
public:
    Executable() = delete;
    Executable(const Executable &);
    Executable(Executable &&) noexcept;
    Executable &operator=(const Executable &);
    Executable &operator=(Executable &&) noexcept;
    ~Executable();

    [[nodiscard]] static vix::Result<Executable> path(vix::files::Path);
    [[nodiscard]] static vix::Result<Executable> search_path(
        std::string_view);
};
```

## Public operations

| Declaration | Contract |
| --- | --- |
| [`Executable() = delete`](#executable-delete) | No default program selection exists. |
| [`Executable(const Executable &)`](#executable-const-executable) | Copies the immutable selection. |
| [`Executable(Executable &&) noexcept`](#executable-executable-noexcept) | Moves the selection. |
| [`Executable &operator=(const Executable &)`](#executable-operator-const-executable) | Copies the selection. |
| [`Executable &operator=(Executable &&) noexcept`](#executable-operator-executable-noexcept) | Moves the selection. |
| [`~Executable()`](#executable) | Releases configuration; does not affect a child. |
| [`static vix::Result<Executable> path(vix::files::Path)`](#static-vix-result-executable-path-vix-files-path) | Accepts a nonempty path; existence and execution are checked by spawn(). |
| [`static vix::Result<Executable> search_path(std::string_view)`](#static-vix-result-executable-search-path-std-string-view) | Accepts a UTF-8 basename without separators or NUL; spawn() searches the effective child PATH. |


### `Executable() = delete`

No default program selection exists.


### `Executable(const Executable &)`

Copies the immutable selection.


### `Executable(Executable &&) noexcept`

Moves the selection.

<span id="assignment"></span>

### `Executable &operator=(const Executable &)`

Copies the selection.


### `Executable &operator=(Executable &&) noexcept`

Moves the selection.

<span id="destructor-executable"></span>

### `~Executable()`

Releases configuration; does not affect a child.

<span id="path"></span>

### `static vix::Result<Executable> path(vix::files::Path)`

Accepts a nonempty path; existence and execution are checked by spawn().

<span id="search-path"></span>

### `static vix::Result<Executable> search_path(std::string_view)`

Accepts a UTF-8 basename without separators or NUL; spawn() searches the effective child PATH.

## Ownership, failure and concurrency

The selection owns its path or search name and may be copied or moved. The string view passed to `search_path()` is copied during the call. Distinct values can be used independently. Concurrent const access to one stable value does not change its selection; assignment or destruction of that C++ object while it is in use requires coordination. A valid selection does not establish that the external program can run or that a child will succeed.

## Resolution boundary

`path()` accepts a nonempty [`files::Path`](/docs/reference/files/types/path/), absolute or relative, without filesystem access. `search_path()` checks that a basename is nonempty, valid UTF-8, contains no NUL and contains no directory separator. Both create selections that can be copied; neither launches a process. Resolution happens in `spawn()` with the effective child environment and working directory. A successful factory call therefore cannot prove that a file exists, is executable, has a usable format or can load its runtime libraries. Invalid selection input returns [`invalid_argument`](/docs/reference/process/errors/invalid_argument/).

On POSIX, `search_path()` consults the child `PATH` and eventually calls `execve` with the selected path. On Windows, lookup consults child `PATH` and `PATHEXT` before `CreateProcessW`; Windows executable extension and argument parsing semantics apply. A name found in a mutable search directory can change before execution, so choose a trusted absolute path when executable identity matters. Errors from native resolution appear in the `spawn()` result.

The current POSIX provider has a limitation when both the configured working directory and a `PATH` entry are relative: launch can report `executable_not_found` for a candidate that exists. An absolute working directory or absolute executable path avoids that combination.

## Example

```cpp
auto selected = vix::process::Executable::search_path("example-tool");
if (!selected)
{
    // The name failed validation; no search was performed yet.
}
```

Check `selected` before constructing `ProcessSpec`. This validates the selection syntax; the effective child `PATH` is searched when the process is spawned. See [executables and arguments](/docs/domains/process/executables-and-arguments/).

## Source code

- [Executable.hpp: public declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Executable.hpp#L105)
- [POSIX provider: Linux, macOS and Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Windows provider: process handles and stream setup](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)
- [WASI provider: selector validation; native launch unavailable](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWasiUnsupported.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Conceptual contract](/docs/domains/process/executables-and-arguments/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
