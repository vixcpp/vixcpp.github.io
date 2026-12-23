# vix::process::ChildOutput

**Header:** `<vix/process/ChildOutput.hpp>` · **Namespace:** `vix::process`

Exclusive parent reader for piped child stdout or stderr. Do not concurrently close and read the same object.

## Declaration

Public interface excerpt; private native handle state is omitted.

```cpp
class ChildOutput
{
public:
    ChildOutput() = delete;
    ChildOutput(const ChildOutput &) = delete;
    ChildOutput &operator=(const ChildOutput &) = delete;
    ChildOutput(ChildOutput &&) noexcept;
    ChildOutput &operator=(ChildOutput &&) = delete;
    ~ChildOutput() noexcept;

    [[nodiscard]] bool is_open() const noexcept;
    [[nodiscard]] vix::Result<std::size_t> read_some(
        std::span<std::byte>);
    [[nodiscard]] vix::Result<void> close();
};
```

## Public operations

| Declaration | Contract |
| --- | --- |
| [`ChildOutput() = delete`](#childoutput-delete) | Obtain from Process::take_stdout() or take_stderr(). |
| [`ChildOutput(const ChildOutput &) = delete`](#childoutput-const-childoutput-delete) | Endpoint ownership is exclusive. |
| [`ChildOutput &operator=(const ChildOutput &) = delete`](#childoutput-operator-const-childoutput-delete) | Endpoint ownership is exclusive. |
| [`ChildOutput(ChildOutput &&) noexcept`](#childoutput-childoutput-noexcept) | Transfers endpoint. |
| [`ChildOutput &operator=(ChildOutput &&) = delete`](#childoutput-operator-childoutput-delete) | Move assignment unavailable. |
| [`~ChildOutput() noexcept`](#childoutput-noexcept) | Closes remaining endpoint without reporting close errors or terminating child. |
| [`bool is_open() const noexcept`](#bool-is-open-const-noexcept) | Reports endpoint ownership, not child liveness or buffered bytes. |
| [`vix::Result<std::size_t> read_some(std::span<std::byte>)`](#vix-result-std-size-t-read-some-std-span-std-byte) | Blocking partial byte read; zero for nonempty buffer means EOF, zero-size buffer also returns zero. |
| [`vix::Result<void> close()`](#vix-result-void-close) | Closes reader; preserves closing error for later observation. |


### `ChildOutput() = delete`

Obtain from Process::take_stdout() or take_stderr().


### `ChildOutput(const ChildOutput &) = delete`

Endpoint ownership is exclusive.

<span id="assignment"></span>

### `ChildOutput &operator=(const ChildOutput &) = delete`

Endpoint ownership is exclusive.


### `ChildOutput(ChildOutput &&) noexcept`

Transfers endpoint.


### `ChildOutput &operator=(ChildOutput &&) = delete`

Move assignment unavailable.

<span id="destructor-childoutput"></span>

### `~ChildOutput() noexcept`

Closes remaining endpoint without reporting close errors or terminating child.

<span id="is-open"></span>

### `bool is_open() const noexcept`

Reports endpoint ownership, not child liveness or buffered bytes.

<span id="read-some"></span>

### `vix::Result<std::size_t> read_some(std::span<std::byte>)`

Blocking partial byte read; zero for nonempty buffer means EOF, zero-size buffer also returns zero.

<span id="close"></span>

### `vix::Result<void> close()`

Closes reader; preserves closing error for later observation.

## Ownership, failure and concurrency

The endpoint owns one native pipe resource after transfer from `Process::take_stdout()` or `take_stderr()`. Its destructor closes it without reporting a close error. A read may block; the caller must preserve the object and buffer until the call returns. Concurrent close, move or destruction with a read on the same object has no supported synchronization contract. Independent `ChildOutput` instances can be read independently, with suitable coordination if both streams belong to one child.

## Reading and EOF

`read_some()` borrows its writable span for a synchronous native read. It may block until bytes arrive or all writers close, and a positive result can be smaller than the span. With a nonempty span, zero means EOF. An empty span also returns zero without performing I/O, so it cannot test for EOF. A failed read can report [`pipe_read_failed`](/docs/reference/process/errors/pipe_read_failed/) instead of a byte count. Bytes are not messages: one child write may require several parent reads, and one read may contain several child writes. The API does not decode text, collect complete output or impose a total size limit.

`close()` releases the parent reader and reports native close errors; a failed close is cached. A second close after success violates the contract. `is_open()` can remain true after EOF because the C++ object may still own the descriptor. Closing the reader discards unread data and can cause a child writing later to receive its operating-system broken-pipe behavior.

The descriptor and close state are not synchronized for concurrent use of one `ChildOutput`. Keep the object and destination span alive while reading. If both stdout and stderr are piped, drain both with independent progress or use an explicit merge; a blocked child can otherwise prevent `wait()` from finishing.

## Example

Given a `ChildOutput reader` taken from a process configured with piped stdout or stderr:

```cpp
std::byte buffer[4096]{};
auto received = reader.read_some(buffer);
```

Check `received`; with this nonempty buffer, a successful count can be smaller than its capacity, and zero means end-of-file. Drain both piped output streams when necessary to prevent backpressure; see [streams and pipes](/docs/domains/process/streams-and-pipes/).

## Source code

- [ChildOutput.hpp: public declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/ChildOutput.hpp)
- [POSIX provider: Linux, macOS and Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Windows provider: process handles and stream setup](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Conceptual contract](/docs/domains/process/streams-and-pipes/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
