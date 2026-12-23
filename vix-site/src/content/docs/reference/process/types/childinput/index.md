# vix::process::ChildInput

**Header:** `<vix/process/ChildInput.hpp>` · **Namespace:** `vix::process`

Exclusive parent writer for piped child stdin. Do not concurrently close and write the same object.

## Declaration

Public interface excerpt; private native handle state is omitted.

```cpp
class ChildInput
{
public:
    ChildInput() = delete;
    ChildInput(const ChildInput &) = delete;
    ChildInput &operator=(const ChildInput &) = delete;
    ChildInput(ChildInput &&) noexcept;
    ChildInput &operator=(ChildInput &&) = delete;
    ~ChildInput() noexcept;

    [[nodiscard]] bool is_open() const noexcept;
    [[nodiscard]] vix::Result<std::size_t> write_some(
        std::span<const std::byte>);
    [[nodiscard]] vix::Result<void> close();
};
```

## Public operations

| Declaration | Contract |
| --- | --- |
| [`ChildInput() = delete`](#childinput-delete) | Obtain from Process::take_stdin(). |
| [`ChildInput(const ChildInput &) = delete`](#childinput-const-childinput-delete) | Endpoint ownership is exclusive. |
| [`ChildInput &operator=(const ChildInput &) = delete`](#childinput-operator-const-childinput-delete) | Endpoint ownership is exclusive. |
| [`ChildInput(ChildInput &&) noexcept`](#childinput-childinput-noexcept) | Transfers endpoint. |
| [`ChildInput &operator=(ChildInput &&) = delete`](#childinput-operator-childinput-delete) | Move assignment unavailable. |
| [`~ChildInput() noexcept`](#childinput-noexcept) | Closes remaining endpoint without reporting close errors or terminating child. |
| [`bool is_open() const noexcept`](#bool-is-open-const-noexcept) | Reports endpoint ownership, not child liveness. |
| [`vix::Result<std::size_t> write_some(std::span<const std::byte>)`](#vix-result-std-size-t-write-some-std-span-const-std-byte) | May block and may write fewer bytes than requested; an empty span succeeds with zero. |
| [`vix::Result<void> close()`](#vix-result-void-close) | Closes write end so child can observe EOF; preserves closing error for later observation. |


### `ChildInput() = delete`

Obtain from Process::take_stdin().


### `ChildInput(const ChildInput &) = delete`

Endpoint ownership is exclusive.

<span id="assignment"></span>

### `ChildInput &operator=(const ChildInput &) = delete`

Endpoint ownership is exclusive.


### `ChildInput(ChildInput &&) noexcept`

Transfers endpoint.


### `ChildInput &operator=(ChildInput &&) = delete`

Move assignment unavailable.

<span id="destructor-childinput"></span>

### `~ChildInput() noexcept`

Closes remaining endpoint without reporting close errors or terminating child.

<span id="is-open"></span>

### `bool is_open() const noexcept`

Reports endpoint ownership, not child liveness.

<span id="write-some"></span>

### `vix::Result<std::size_t> write_some(std::span<const std::byte>)`

Blocking partial byte write; zero-size succeeds with zero; broken pipe is an error.

<span id="close"></span>

### `vix::Result<void> close()`

Closes write end so child can observe EOF; preserves closing error for later observation.

## Ownership, failure and concurrency

The endpoint owns one native pipe resource after transfer from `Process::take_stdin()`. Its destructor closes it without reporting a close error. A write may block; the caller must preserve the object and buffer until the call returns. Concurrent close, move or destruction with a write on the same object has no supported synchronization contract. Independent `ChildInput` instances can be used independently, subject to the application's coordination of shared child behavior.

## Byte transfer and closure

`write_some()` accepts a borrowed span for the duration of a synchronous native write. It may block when the finite pipe buffer is full and may return fewer bytes than the span contains; advance the span by the returned count and retry if the protocol requires all bytes. A zero-length span returns zero without touching the pipe. If the child has closed its read end, the call can report [`broken_pipe`](/docs/reference/process/errors/broken_pipe/). On supported POSIX platforms, Vix handles `SIGPIPE` for this write so the error can be returned; unrelated pending signals retain their own semantics. A successful write confirms pipe acceptance, not processing by the child.

Closing the writer lets a child waiting for EOF finish reading after it consumes buffered bytes, provided no other writer remains open. `close()` reports native close errors, and a failed close is cached for a subsequent call. After a successful close, calling `close()` again violates this object's contract. `is_open()` only describes ownership of the endpoint. It cannot determine whether the child is alive or whether its read end remains open.

The descriptor and close state are not synchronized for concurrent operations on one `ChildInput`. Keep the object and its input buffer alive until a blocking call returns. Destruction closes the endpoint without reporting errors and does not terminate or wait for the child.

## Example

Given a `ChildInput writer` taken from a process configured with piped stdin:

```cpp
std::byte data[1]{std::byte{0x41}};
auto written = writer.write_some(data);
```

Check `written` and its byte count before advancing through a larger input buffer. Close the writer when input is complete so the child can observe end-of-file once all writers close; see [streams and pipes](/docs/domains/process/streams-and-pipes/).

## Source code

- [ChildInput.hpp: public declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/ChildInput.hpp)
- [POSIX provider: Linux, macOS and Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Windows provider: process handles and stream setup](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Conceptual contract](/docs/domains/process/streams-and-pipes/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
