# vix::process::StandardInput

**Header:** `<vix/process/Stdio.hpp>` · **Namespace:** `vix::process`

Child standard-input policy. The selected mode is independent of stdout and stderr.

## Declaration

Public interface excerpt; private policy state is omitted.

```cpp
class StandardInput
{
public:
    StandardInput() = delete;
    StandardInput(const StandardInput &) noexcept = default;
    StandardInput(StandardInput &&) noexcept = default;
    StandardInput &operator=(const StandardInput &) noexcept = default;
    StandardInput &operator=(StandardInput &&) noexcept = default;

    [[nodiscard]] static StandardInput inherit() noexcept;
    [[nodiscard]] static StandardInput null() noexcept;
    [[nodiscard]] static StandardInput pipe() noexcept;
    [[nodiscard]] static StandardInput from_file(vix::files::File &) noexcept;
};
```

## Public operations

| Declaration | Contract |
| --- | --- |
| [`StandardInput() = delete`](#standardinput-delete) | Choose a mode. |
| [`StandardInput(const StandardInput &) noexcept = default`](#standardinput-const-standardinput-noexcept-default) | Copies policy; a file policy retains its borrowed File pointer. |
| [`StandardInput(StandardInput &&) noexcept = default`](#standardinput-standardinput-noexcept-default) | Moves policy. |
| [`StandardInput &operator=(const StandardInput &) noexcept = default`](#standardinput-operator-const-standardinput-noexcept-default) | Copies policy. |
| [`StandardInput &operator=(StandardInput &&) noexcept = default`](#standardinput-operator-standardinput-noexcept-default) | Moves policy. |
| [`static StandardInput inherit() noexcept`](#static-standardinput-inherit-noexcept) | Connects the corresponding parent stream. |
| [`static StandardInput null() noexcept`](#static-standardinput-null-noexcept) | Connects a null source, so reads reach EOF. |
| [`static StandardInput pipe() noexcept`](#static-standardinput-pipe-noexcept) | Selects a pipe created during `spawn()`; the parent can take a `ChildInput` writer. |
| [`static StandardInput from_file(vix::files::File &) noexcept`](#static-standardinput-from-file-vix-files-file-noexcept) | Borrows an open readable File until spawn() duplicates its native handle. |


### `StandardInput() = delete`

Choose a mode.


### `StandardInput(const StandardInput &) noexcept = default`

Copies policy; a file policy retains its borrowed File pointer.


### `StandardInput(StandardInput &&) noexcept = default`

Moves policy.

<span id="assignment"></span>

### `StandardInput &operator=(const StandardInput &) noexcept = default`

Copies policy.


### `StandardInput &operator=(StandardInput &&) noexcept = default`

Moves policy.

<span id="inherit"></span>

### `static StandardInput inherit() noexcept`

Connects the corresponding parent stream.

<span id="null"></span>

### `static StandardInput null() noexcept`

Connects a null source, so reads reach EOF.

<span id="pipe"></span>

### `static StandardInput pipe() noexcept`

Selects a pipe. During successful `spawn()`, the child receives its read end and the returned `Process` initially owns the parent writer.

<span id="from-file"></span>

### `static StandardInput from_file(vix::files::File &) noexcept`

Borrows an open readable File until spawn() duplicates its native handle.

## Ownership, failure and concurrency

This is a copyable configuration value. A file policy borrows [`vix::files::File`](/docs/reference/files/types/file/) through `spawn()` and requires read access; Vix duplicates a native handle for the child during launch. Neither the policy nor `pipe()` creates a process or pipe by itself. Distinct policy values can be used independently; coordinate modification or destruction of one C++ value with any concurrent access.

## File and pipe ownership

`inherit()` selects the parent standard input as the child's source. The native setup can depend on whether that stream exists; the Windows provider substitutes the null device when an inherited standard handle is absent. `null()` supplies EOF. `pipe()` creates a child reader and a transferable parent [`ChildInput`](/docs/reference/process/types/childinput/) writer at launch. `from_file()` borrows an open readable or read-write `files::File` until `spawn()` duplicates its native handle. The policy does not transfer ownership of the File. After a successful launch, the child owns its prepared stream independently of the policy value. A closed, moved-from or wrongly accessed File violates the launch precondition.

## Example

```cpp
spec.set_stdin(vix::process::StandardInput::pipe());
```

Here `spec` is a `vix::process::ProcessSpec`. After successful `spawn(spec)`, take the parent writer with `Process::take_stdin()`. Close it when no more bytes will be sent; see [standard streams](/docs/domains/process/streams-and-pipes/).

## Source code

- [Stdio.hpp: public declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Stdio.hpp#L84)
- [POSIX provider: Linux, macOS and Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Windows provider: process handles and stream setup](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)
- [WASI provider: unsupported launch boundary](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWasiUnsupported.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Conceptual contract](/docs/domains/process/streams-and-pipes/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
