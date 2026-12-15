# vix::process::StandardOutput

**Header:** `<vix/process/Stdio.hpp>` · **Namespace:** `vix::process`

Child standard-output policy.

## Declaration

```cpp
class StandardOutput;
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
| [`static StandardOutput pipe() noexcept`](#static-standardoutput-pipe-noexcept) | Creates a child write endpoint and a parent ChildOutput reader. |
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

Creates a child write endpoint and a parent ChildOutput reader.

<span id="to-file"></span>

### `static StandardOutput to_file(vix::files::File &) noexcept`

Borrows an open writable File until spawn() duplicates its native handle; does not truncate it.

## Ownership, failure and concurrency

This is a configuration value. File policies borrow `vix::files::File` through `spawn()` and require appropriate access; Vix duplicates a native handle for the child during launch. No policy by itself owns or creates an operating-system process.

## File and pipe ownership

`inherit()` connects the child's stdout to the corresponding parent stream; `null()` discards it. `pipe()` creates a child writer and a transferable parent `ChildOutput` reader. `to_file()` borrows an open writable or read-write `files::File` until `spawn()` duplicates its native handle. It does not open, create, truncate or take ownership of the File. Offsets and concurrent use follow the underlying native file resource. A closed, moved-from or wrongly accessed File violates the launch precondition.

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
