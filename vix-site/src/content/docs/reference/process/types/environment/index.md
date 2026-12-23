# vix::process::Environment

**Header:** `<vix/process/Environment.hpp>` · **Namespace:** `vix::process`

Immutable child-environment configuration. POSIX names are case-sensitive; Windows matching is case-insensitive.

## Declaration

Public interface excerpt; private configuration state is omitted.

```cpp
class Environment
{
public:
    Environment() = delete;
    Environment(const Environment &);
    Environment(Environment &&) noexcept;
    Environment &operator=(const Environment &);
    Environment &operator=(Environment &&) noexcept;
    ~Environment();

    [[nodiscard]] static Environment inherit() noexcept;
    [[nodiscard]] static Environment empty() noexcept;
    [[nodiscard]] vix::Result<Environment> with(
        std::string_view name, std::string_view value) const;
    [[nodiscard]] vix::Result<Environment> without(
        std::string_view name) const;
};
```

## Public operations

| Declaration | Contract |
| --- | --- |
| [`Environment() = delete`](#environment-delete) | Use a named factory. |
| [`Environment(const Environment &)`](#environment-const-environment) | Shares immutable configuration. |
| [`Environment(Environment &&) noexcept`](#environment-environment-noexcept) | Moves configuration. |
| [`Environment &operator=(const Environment &)`](#environment-operator-const-environment) | Copies configuration. |
| [`Environment &operator=(Environment &&) noexcept`](#environment-operator-environment-noexcept) | Moves configuration. |
| [`~Environment()`](#environment) | Releases configuration without changing a parent or running child. |
| [`static Environment inherit() noexcept`](#static-environment-inherit-noexcept) | Selects parent variables, captured when `spawn()` prepares the child. |
| [`static Environment empty() noexcept`](#static-environment-empty-noexcept) | Starts with no inherited variables, including PATH. |
| [`vix::Result<Environment> with(std::string_view name, std::string_view value) const`](#vix-result-environment-with-std-string-view-name-std-string-view-value-const) | Returns a new overlay with a value. Rejects empty, invalid UTF-8, NUL or equals in names; values may be empty. |
| [`vix::Result<Environment> without(std::string_view name) const`](#vix-result-environment-without-std-string-view-name-const) | Returns a new overlay that removes a variable. Name validation is the same as with(). |


### `Environment() = delete`

Use a named factory.


### `Environment(const Environment &)`

Shares immutable configuration.


### `Environment(Environment &&) noexcept`

Moves configuration.

<span id="assignment"></span>

### `Environment &operator=(const Environment &)`

Copies configuration.


### `Environment &operator=(Environment &&) noexcept`

Moves configuration.

<span id="destructor-environment"></span>

### `~Environment()`

Releases configuration without changing a parent or running child.

<span id="inherit"></span>

### `static Environment inherit() noexcept`

Selects parent variables. The snapshot is collected when `spawn()` prepares the child, so a change to the parent environment between configuration and launch can affect inheritance.

<span id="empty"></span>

### `static Environment empty() noexcept`

Starts with no inherited variables, including PATH.

<span id="with"></span>

### `vix::Result<Environment> with(std::string_view name, std::string_view value) const`

Returns a new overlay with a value. Rejects empty, invalid UTF-8, NUL or equals in names; values may be empty.

<span id="without"></span>

### `vix::Result<Environment> without(std::string_view name) const`

Returns a new overlay that removes a variable. Name validation is the same as with().

## Ownership, failure and concurrency

The immutable configuration state can be shared by copies. `with()` and `without()` create independent changed state; they do not mutate the source value. Distinct values can be used independently, and concurrent const access to a stable value does not mutate its state. Assignment or destruction of the same C++ object while another thread accesses it requires external coordination. The state holds owned strings, so the input string views need only remain valid for the duration of the call.

## Inheritance and overlays

`inherit()` selects the parent environment for capture during preparation for `spawn()`, then applies `with()` and `without()` overlays. `empty()` starts with no variables, including no inherited `PATH`. Both factories return configuration values, not snapshots of a running child's environment. `with()` and `without()` return new values while leaving the original untouched. Names must be nonempty UTF-8 without NUL or `=`; values must be UTF-8 without NUL and may be empty. Invalid input returns [`invalid_environment`](/docs/reference/process/errors/invalid_environment/).

POSIX overlays match names case-sensitively. Windows names are matched case-insensitively in the constructed Unicode environment block. A change affects only the future child; neither the parent environment nor an already-running child changes. Environment inheritance can disclose credentials or other sensitive values to an external program, so consider `empty()` plus explicit values for a trusted minimal child environment.

## Example

```cpp
vix::process::Environment base = vix::process::Environment::empty();
auto configured = base.with("MODE", "sample");
if (!configured)
{
    // Inspect configured.error(); base is unchanged.
}
```

Check `configured` before supplying its value to `ProcessSpec`. This creates child configuration without changing the parent's environment. See [environment and working directory](/docs/domains/process/environment-and-directory/).

## Source code

- [Environment.hpp: public declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Environment.hpp#L134)
- [POSIX provider: Linux, macOS and Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Windows provider: process handles and stream setup](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)
- [WASI provider: configuration validation; native launch unavailable](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWasiUnsupported.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Conceptual contract](/docs/domains/process/environment-and-directory/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
