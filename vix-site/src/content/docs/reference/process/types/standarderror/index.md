# vix::process::StandardError

**Header:** `<vix/process/Stdio.hpp>` · **Namespace:** `vix::process`

Child standard-error policy. It can be independent or merged into stdout.

## Declaration

```cpp
class StandardError;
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
| [`static StandardError pipe() noexcept`](#static-standarderror-pipe-noexcept) | Creates a separate parent ChildOutput reader. |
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

Creates a separate parent ChildOutput reader.

<span id="to-file"></span>

### `static StandardError to_file(vix::files::File &) noexcept`

Borrows an open writable File until spawn() duplicates its native handle.

<span id="merge-with-stdout"></span>

### `static StandardError merge_with_stdout() noexcept`

Routes stderr to the configured stdout destination; only stdout has a pipe reader when stdout is piped.

## Ownership, failure and concurrency

This is a configuration value. File policies borrow `vix::files::File` through `spawn()` and require appropriate access; Vix duplicates a native handle for the child during launch. No policy by itself owns or creates an operating-system process.

## Independent and merged output

`inherit()`, `null()`, `pipe()` and `to_file()` configure stderr independently of stdout. `merge_with_stdout()` instead routes the child's stderr to the configured stdout destination, so there is no separate stderr reader to take. The parent cannot later recover which bytes came from which stream. `to_file()` borrows an open writable or read-write `files::File` through `spawn()`, without opening or truncating it. A closed or incompatible File violates the launch precondition.

## Source code

- [Stdio.hpp — public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/Stdio.hpp)
- [POSIX provider — Linux, macOS and Android](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [Windows provider — process handles and stream setup](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)
- [WASI provider — unsupported launch boundary](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWasiUnsupported.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Conceptual contract](/docs/domains/process/streams-and-pipes/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
