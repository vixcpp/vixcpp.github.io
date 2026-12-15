# vix::process::StandardError

**Header:** `<vix/process/Stdio.hpp>` · **Namespace:** `vix::process`

Child standard-error policy. It can be independent or merged into stdout.

## Declaration

Public interface excerpt; private policy state is omitted.

```cpp
class StandardError
{
public:
    StandardError() = delete;
    StandardError(const StandardError &) noexcept = default;
    StandardError(StandardError &&) noexcept = default;
    StandardError &operator=(const StandardError &) noexcept = default;
    StandardError &operator=(StandardError &&) noexcept = default;

    [[nodiscard]] static StandardError inherit() noexcept;
    [[nodiscard]] static StandardError null() noexcept;
    [[nodiscard]] static StandardError pipe() noexcept;
    [[nodiscard]] static StandardError to_file(vix::files::File &) noexcept;
    [[nodiscard]] static StandardError merge_with_stdout() noexcept;
};
```

## Public operations

| Declaration | Contract |
| --- | --- |
| [`StandardError() = delete`](#standarderror-delete) | Choose a mode. |
| [`StandardError(const StandardError &) noexcept = default`](#standarderror-const-standarderror-noexcept-default) | Copies policy; file policy retains a borrowed File pointer. |
| [`StandardError(StandardError &&) noexcept = default`](#standarderror-standarderror-noexcept-default) | Moves policy. |
| [`StandardError &operator=(const StandardError &) noexcept = default`](#standarderror-operator-const-standarderror-noexcept-default) | Copies policy. |
| [`StandardError &operator=(StandardError &&) noexcept = default`](#standarderror-operator-standarderror-noexcept-default) | Moves policy. |
| [`static StandardError inherit() noexcept`](#static-standarderror-inherit-noexcept) | Connects corresponding parent stream. |
| [`static StandardError null() noexcept`](#static-standarderror-null-noexcept) | Discards bytes. |
| [`static StandardError pipe() noexcept`](#static-standarderror-pipe-noexcept) | Selects a separate pipe created during `spawn()`; the parent can take its reader. |
| [`static StandardError to_file(vix::files::File &) noexcept`](#static-standarderror-to-file-vix-files-file-noexcept) | Borrows an open writable File until spawn() duplicates its native handle. |
| [`static StandardError merge_with_stdout() noexcept`](#static-standarderror-merge-with-stdout-noexcept) | Routes stderr to the configured stdout destination; only stdout has a pipe reader when stdout is piped. |


### `StandardError() = delete`

Choose a mode.


### `StandardError(const StandardError &) noexcept = default`

Copies policy; file policy retains a borrowed File pointer.


### `StandardError(StandardError &&) noexcept = default`

Moves policy.

<span id="assignment"></span>

### `StandardError &operator=(const StandardError &) noexcept = default`

Copies policy.


### `StandardError &operator=(StandardError &&) noexcept = default`

Moves policy.

<span id="inherit"></span>

### `static StandardError inherit() noexcept`

Connects corresponding parent stream.

<span id="null"></span>

### `static StandardError null() noexcept`

Discards bytes.

<span id="pipe"></span>

### `static StandardError pipe() noexcept`

Selects a separate pipe. During successful `spawn()`, the child receives its write end and the returned `Process` initially owns the parent reader.

<span id="to-file"></span>

### `static StandardError to_file(vix::files::File &) noexcept`

Borrows an open writable File until spawn() duplicates its native handle.

<span id="merge-with-stdout"></span>

### `static StandardError merge_with_stdout() noexcept`

Routes stderr to the configured stdout destination; only stdout has a pipe reader when stdout is piped.

## Ownership, failure and concurrency

This is a copyable configuration value. A file policy borrows [`vix::files::File`](/docs/reference/files/types/file/) through `spawn()` and requires write access; Vix duplicates a native handle for the child during launch. Neither the policy nor `pipe()` creates a process or pipe by itself. Distinct policy values can be used independently; coordinate modification or destruction of one C++ value with any concurrent access.

## Independent and merged output

`inherit()`, `null()`, `pipe()` and `to_file()` configure stderr independently of stdout. The Windows provider substitutes the null device when an inherited standard handle is absent. `merge_with_stdout()` instead routes the child's stderr to the configured stdout destination, so there is no separate stderr reader to take. The parent cannot later recover which bytes came from which stream, and interleaving between writes from the two streams is not a message ordering guarantee. `to_file()` borrows an open writable or read-write `files::File` through `spawn()`, without opening or truncating it. A closed or incompatible File violates the launch precondition.

## Example

```cpp
spec.set_stdout(vix::process::StandardOutput::pipe());
spec.set_stderr(vix::process::StandardError::merge_with_stdout());
```

Here `spec` is a `vix::process::ProcessSpec`. After successful `spawn(spec)`, `Process::take_stdout()` retrieves the one combined parent reader; `take_stderr()` cannot retrieve a separate endpoint. This does not make child output a Vix Toolchain diagnostic; see [standard streams](/docs/domains/process/streams-and-pipes/).

## Source code

- [Stdio.hpp: public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/Stdio.hpp#L450)
- [POSIX provider: Linux, macOS and Android](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [Windows provider: process handles and stream setup](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)
- [WASI provider: unsupported launch boundary](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWasiUnsupported.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Conceptual contract](/docs/domains/process/streams-and-pipes/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
