# vix::process::Environment

**Header:** `<vix/process/Environment.hpp>` · **Namespace:** `vix::process`

Immutable child-environment configuration. POSIX names are case-sensitive; Windows matching is case-insensitive.

## Declaration

```cpp
class Environment;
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
| [`static Environment inherit() noexcept`](#static-environment-inherit-noexcept) | Starts from parent variables captured for spawn(). |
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

Starts from parent variables captured for spawn().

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

This value may be copied or moved as declared above. A valid value does not by itself guarantee that the external executable can run or that the child succeeds. Follow the linked conceptual chapter for the platform and lifetime boundary.

## Inheritance and overlays

`inherit()` captures the parent environment during preparation for `spawn()`, then applies `with()` and `without()` overlays. `empty()` starts with no variables, including no `PATH`. Both factories return configuration values, not snapshots of a running child's environment. `with()` and `without()` return new values while leaving the original untouched. Names must be nonempty UTF-8 without NUL or `=`; values must be UTF-8 without NUL and may be empty. Invalid input returns `invalid_environment`.

POSIX overlays match names case-sensitively. Windows names are matched case-insensitively in the constructed Unicode environment block. A change affects only the future child; neither the parent environment nor an already-running child changes. Environment inheritance can disclose credentials or other sensitive values to an external program, so consider `empty()` plus explicit values for a trusted minimal child environment.

## Source code

- [Environment.hpp — public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/Environment.hpp)
- [POSIX provider — Linux, macOS and Android](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [Windows provider — process handles and stream setup](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)
- [WASI provider — unsupported launch boundary](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWasiUnsupported.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Conceptual contract](/docs/domains/process/environment-and-directory/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
