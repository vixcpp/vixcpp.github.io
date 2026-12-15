# vix::process::StandardInput

**Header:** `<vix/process/Stdio.hpp>` · **Namespace:** `vix::process`

Child standard-input policy. The selected mode is independent of stdout and stderr.

## Declaration

```cpp
class StandardInput;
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
| [`static StandardInput pipe() noexcept`](#static-standardinput-pipe-noexcept) | Creates a child read endpoint and a parent ChildInput writer. |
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

Creates a child read endpoint and a parent ChildInput writer.

<span id="from-file"></span>

### `static StandardInput from_file(vix::files::File &) noexcept`

Borrows an open readable File until spawn() duplicates its native handle.

## Ownership, failure and concurrency

This is a configuration value. File policies borrow `vix::files::File` through `spawn()` and require appropriate access; Vix duplicates a native handle for the child during launch. No policy by itself owns or creates an operating-system process.

## File and pipe ownership

`inherit()` connects the child's stdin to the corresponding parent standard stream. `null()` supplies EOF. `pipe()` creates a child reader and a transferable parent `ChildInput` writer at launch. `from_file()` borrows an open readable or read-write `files::File` until `spawn()` duplicates its native handle. The policy does not transfer ownership of the File. After a successful launch, the child owns its prepared stream independently of the policy value. A closed, moved-from or wrongly accessed File violates the launch precondition.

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
