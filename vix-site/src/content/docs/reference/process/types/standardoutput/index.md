# vix::process::StandardOutput

**Header:** `<vix/process/Stdio.hpp>` · **Namespace:** `vix::process`

Child standard-output policy.

## Declaration

Public interface excerpt; private policy state is omitted.

```cpp
class StandardOutput
{
public:
    StandardOutput() = delete;
    StandardOutput(const StandardOutput &) noexcept = default;
    StandardOutput(StandardOutput &&) noexcept = default;
    StandardOutput &operator=(const StandardOutput &) noexcept = default;
    StandardOutput &operator=(StandardOutput &&) noexcept = default;

    [[nodiscard]] static StandardOutput inherit() noexcept;
    [[nodiscard]] static StandardOutput null() noexcept;
    [[nodiscard]] static StandardOutput pipe() noexcept;
    [[nodiscard]] static StandardOutput to_file(vix::files::File &) noexcept;
};
```

## Public operations

| Declaration | Contract |
| --- | --- |
| [`StandardOutput() = delete`](#standardoutput-delete) | Choose a mode. |
| [`StandardOutput(const StandardOutput &) noexcept = default`](#standardoutput-const-standardoutput-noexcept-default) | Copies policy; file policy retains a borrowed File pointer. |
| [`StandardOutput(StandardOutput &&) noexcept = default`](#standardoutput-standardoutput-noexcept-default) | Moves policy. |
| [`StandardOutput &operator=(const StandardOutput &) noexcept = default`](#standardoutput-operator-const-standardoutput-noexcept-default) | Copies policy. |
| [`StandardOutput &operator=(StandardOutput &&) noexcept = default`](#standardoutput-operator-standardoutput-noexcept-default) | Moves policy. |
| [`static StandardOutput inherit() noexcept`](#static-standardoutput-inherit-noexcept) | Connects corresponding parent stream. |
| [`static StandardOutput null() noexcept`](#static-standardoutput-null-noexcept) | Discards bytes. |
| [`static StandardOutput pipe() noexcept`](#static-standardoutput-pipe-noexcept) | Selects a pipe created during `spawn()`; the parent can take a `ChildOutput` reader. |
| [`static StandardOutput to_file(vix::files::File &) noexcept`](#static-standardoutput-to-file-vix-files-file-noexcept) | Borrows an open writable File until spawn() duplicates its native handle; does not truncate it. |


### `StandardOutput() = delete`

Choose a mode.


### `StandardOutput(const StandardOutput &) noexcept = default`

Copies policy; file policy retains a borrowed File pointer.


### `StandardOutput(StandardOutput &&) noexcept = default`

Moves policy.

<span id="assignment"></span>

### `StandardOutput &operator=(const StandardOutput &) noexcept = default`

Copies policy.


### `StandardOutput &operator=(StandardOutput &&) noexcept = default`

Moves policy.

<span id="inherit"></span>

### `static StandardOutput inherit() noexcept`

Connects corresponding parent stream.

<span id="null"></span>

### `static StandardOutput null() noexcept`

Discards bytes.

<span id="pipe"></span>

### `static StandardOutput pipe() noexcept`

Selects a pipe. During successful `spawn()`, the child receives its write end and the returned `Process` initially owns the parent reader.

<span id="to-file"></span>

### `static StandardOutput to_file(vix::files::File &) noexcept`

Borrows an open writable File until spawn() duplicates its native handle; does not truncate it.

## Ownership, failure and concurrency

This is a copyable configuration value. A file policy borrows [`vix::files::File`](/docs/reference/files/types/file/) through `spawn()` and requires write access; Vix duplicates a native handle for the child during launch. Neither the policy nor `pipe()` creates a process or pipe by itself. Distinct policy values can be used independently; coordinate modification or destruction of one C++ value with any concurrent access.

## File and pipe ownership

`inherit()` selects the parent standard output as the child's destination. The Windows provider substitutes the null device when an inherited standard handle is absent. `null()` discards output. `pipe()` creates a child writer and a transferable parent [`ChildOutput`](/docs/reference/process/types/childoutput/) reader during launch. `to_file()` borrows an open writable or read-write `files::File` until `spawn()` duplicates its native handle. It does not open, create, truncate or take ownership of the File. Offsets and concurrent use follow the underlying native file resource. A closed, moved-from or wrongly accessed File violates the launch precondition.

## Example

```cpp
spec.set_stdout(vix::process::StandardOutput::pipe());
```

Here `spec` is a `vix::process::ProcessSpec`. After successful `spawn(spec)`, take the parent reader with `Process::take_stdout()`. Consume it while the child runs to avoid pipe backpressure; see [standard streams](/docs/domains/process/streams-and-pipes/).

## Source code

- [Stdio.hpp: public declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Stdio.hpp#L272)
- [POSIX provider: Linux, macOS and Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Windows provider: process handles and stream setup](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)
- [WASI provider: unsupported launch boundary](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWasiUnsupported.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Conceptual contract](/docs/domains/process/streams-and-pipes/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
