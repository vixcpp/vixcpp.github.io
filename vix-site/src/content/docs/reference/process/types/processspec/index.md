# vix::process::ProcessSpec

**Header:** `<vix/process/ProcessSpec.hpp>` · **Namespace:** `vix::process`

Launch configuration owning its argument strings and environment selection. File-backed stream policies borrow a [`File`](/docs/reference/files/types/file/) until `spawn()` finishes preparing the child.

## Declaration

```cpp
class ProcessSpec
{
public:
    ProcessSpec() = delete;
    explicit ProcessSpec(Executable);
    ProcessSpec(const ProcessSpec&);
    ProcessSpec(ProcessSpec&&) noexcept;
    ProcessSpec& operator=(const ProcessSpec&);
    ProcessSpec& operator=(ProcessSpec&&) noexcept;
    ~ProcessSpec();

    [[nodiscard]] vix::Result<void> add_argument(std::string_view);
    void set_environment(Environment);
    [[nodiscard]] vix::Result<void> set_working_directory(vix::files::Path);
    void set_stdin(StandardInput);
    void set_stdout(StandardOutput);
    void set_stderr(StandardError);

private:
    // Owning configuration state and implementation access omitted from this excerpt.
};
```

## Public operations

| Declaration | Contract |
| --- | --- |
| [`ProcessSpec() = delete`](#processspec-delete) | An executable is required. |
| [`explicit ProcessSpec(Executable)`](#explicit-processspec-executable) | Begins with inherited environment and streams, no arguments and no explicit directory. |
| [`ProcessSpec(const ProcessSpec &)`](#processspec-const-processspec) | Copies configuration; file stream policies still borrow the original File. |
| [`ProcessSpec(ProcessSpec &&) noexcept`](#processspec-processspec-noexcept) | Moves configuration. |
| [`ProcessSpec &operator=(const ProcessSpec &)`](#processspec-operator-const-processspec) | Copies configuration. |
| [`ProcessSpec &operator=(ProcessSpec &&) noexcept`](#processspec-operator-processspec-noexcept) | Moves configuration. |
| [`~ProcessSpec()`](#processspec) | Releases configuration; does not stop a child. |
| [`vix::Result<void> add_argument(std::string_view)`](#vix-result-void-add-argument-std-string-view) | Copies one UTF-8 argument; empty is allowed, embedded NUL and malformed UTF-8 are rejected. |
| [`void set_environment(Environment)`](#void-set-environment-environment) | Replaces the child environment selection. |
| [`vix::Result<void> set_working_directory(vix::files::Path)`](#vix-result-void-set-working-directory-vix-files-path) | Stores a nonempty directory; spawn() checks usability. The parent directory is unchanged. |
| [`void set_stdin(StandardInput)`](#void-set-stdin-standardinput) | Selects child stdin. |
| [`void set_stdout(StandardOutput)`](#void-set-stdout-standardoutput) | Selects child stdout. |
| [`void set_stderr(StandardError)`](#void-set-stderr-standarderror) | Selects child stderr. |


### `ProcessSpec() = delete`

An executable is required.


### `explicit ProcessSpec(Executable)`

Begins with inherited environment and streams, no arguments and no explicit directory.


### `ProcessSpec(const ProcessSpec &)`

Copies configuration; file stream policies still borrow the original File.


### `ProcessSpec(ProcessSpec &&) noexcept`

Moves configuration.

<span id="assignment"></span>

### `ProcessSpec &operator=(const ProcessSpec &)`

Copies configuration.


### `ProcessSpec &operator=(ProcessSpec &&) noexcept`

Moves configuration.

<span id="destructor-processspec"></span>

### `~ProcessSpec()`

Releases configuration; does not stop a child.

<span id="add-argument"></span>

### `vix::Result<void> add_argument(std::string_view)`

Copies one UTF-8 argument; empty is allowed, embedded NUL and malformed UTF-8 are rejected.

<span id="set-environment"></span>

### `void set_environment(Environment)`

Replaces the child environment selection.

<span id="set-working-directory"></span>

### `vix::Result<void> set_working_directory(vix::files::Path)`

Stores a nonempty directory; spawn() checks usability. The parent directory is unchanged.

<span id="set-stdin"></span>

### `void set_stdin(StandardInput)`

Selects child stdin.

<span id="set-stdout"></span>

### `void set_stdout(StandardOutput)`

Selects child stdout.

<span id="set-stderr"></span>

### `void set_stderr(StandardError)`

Selects child stderr.

## Ownership, failure and concurrency

The configuration owns copied arguments and environment values. File-backed stream policies borrow file objects until `spawn()` completes. Copy construction makes an independent mutable configuration, while the borrowed file pointers still point to the same files. Distinct copies can be configured independently. Copying or mutating the same specification during another access requires caller synchronization. Configuration validation can fail before launch; `spawn()` can fail during native preparation or creation; a successfully launched child can then exit unsuccessfully. These are separate outcomes.

## Configuration lifetime

Construction requires an [`Executable`](/docs/reference/process/types/executable/) and defaults to inherited environment and standard streams. Every `add_argument()` appends one copied UTF-8 string in order, including an empty string when requested. Embedded NUL or malformed UTF-8 yields [`invalid_argument`](/docs/reference/process/errors/invalid_argument/); the API does no shell parsing. `set_working_directory()` stores a nonempty [`files::Path`](/docs/reference/files/types/path/); the provider checks directory access during `spawn()`. The parent process working directory is not modified.

Each stream setter replaces only that stream's policy. A `from_file()` or `to_file()` policy stores a borrowed `files::File` pointer, including across copies of the specification. The File must remain alive, open and access-compatible until `spawn()` has duplicated its native handle. The setters themselves do not validate the eventual file or allocate a pipe. The parent and child own their respective pipe ends only after a successful launch.

The specification is a mutable C++ object, so concurrent mutation or copying of the same instance needs caller synchronization. Once `spawn()` has consumed a copy of the spec, a separate retained copy can be reused according to its own file-borrowing requirements. Allocation failure follows Vix Standard's allocation policy; the declared `noexcept` markings above apply only to the marked operations.

## Example

Given an `Executable` returned by one of its factories, this configuration passes two distinct arguments and requests a pipe for the child's stdout. The executable has been selected, but resolution occurs later during `spawn()`:

```cpp
vix::process::ProcessSpec spec(std::move(executable));

auto first = spec.add_argument("--format");
auto second = spec.add_argument("plain text");

if (!first || !second)
{
    // Handle argument validation before calling spawn().
}

spec.set_stdout(vix::process::StandardOutput::pipe());
```

`"plain text"` remains one argument. See [creating a process](/docs/domains/process/getting-started/) for a complete launch example.

## Source code

- [ProcessSpec.hpp: public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/ProcessSpec.hpp#L133)
- [POSIX provider: Linux, macOS and Android](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [Windows provider: process handles and stream setup](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)
- [WASI provider: unsupported launch boundary](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWasiUnsupported.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Conceptual contract](/docs/domains/process/getting-started/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
