# vix::Arguments

Declared in `<vix/Args.hpp>`.

## Declaration

```cpp
class Arguments;
```

A borrowed view of the user arguments in `main`.

`argc` and `argv` remain owned by the caller. `size()` omits `argv[0]`; `program()` views it. Returned string views and iterators require the original argument storage to remain valid and unchanged. Invalid metadata, null accessed entries, out-of-range indexing, and invalid iterator access terminate. No option parsing occurs.

## Contract

| Aspect | Behavior |
| --- | --- |
| Parameters | `argc` and `argv` from a valid `main` entry point. |
| Return and state | `size()` counts user arguments only; `program()` views the program name; indexing and iteration yield `std::string_view`. |
| Preconditions | The original argument array and accessed entries must be valid; bounds and null-entry violations terminate. |
| Ownership and lifetime | The view and iterator do not own `argv` or its strings. Keep the storage alive and unchanged while views are used. |
| Thread safety | Concurrent reads are safe while `argv` remains unchanged; synchronize external mutation. |
| Exceptions and allocation | Public operations are `noexcept` and do not copy or allocate argument strings. |

## Public interface

| Member | Declaration and behavior |
| --- | --- |
| [`Arguments`](#arguments) | `Arguments(int argc, char** argv) noexcept` — Stores a borrowed view; rejects negative `argc` or null `argv` with positive `argc`. |
| [`size`](#size) | `std::size_t size() const noexcept` — Number of user arguments, excluding the program name. |
| [`empty`](#empty) | `bool empty() const noexcept` — Whether there are no user arguments. |
| [`program`](#program) | `std::string_view program() const noexcept` — View of `argv[0]`, or empty when `argc == 0`. |
| [`operator_index`](#operator-index) | `std::string_view operator[](std::size_t index) const noexcept` — Zero-based user argument; out-of-range or null entry terminates. |
| [`begin`](#begin) | `iterator begin() const noexcept` — First user argument; empty range when `argc == 0`. |
| [`end`](#end) | `iterator end() const noexcept` — One-past-last user argument. |

## Member contracts

### Arguments

`Arguments(int argc, char** argv) noexcept`

Stores a borrowed view; rejects negative `argc` or null `argv` with positive `argc`.

### Size

`std::size_t size() const noexcept`

Number of user arguments, excluding the program name.

### Empty

`bool empty() const noexcept`

Whether there are no user arguments.

### Program

`std::string_view program() const noexcept`

View of `argv[0]`, or empty when `argc == 0`.

### Operator Index

`std::string_view operator[](std::size_t index) const noexcept`

Zero-based user argument; out-of-range or null entry terminates.

### Begin

`iterator begin() const noexcept`

First user argument; empty range when `argc == 0`.

### End

`iterator end() const noexcept`

One-past-last user argument.

## Example

For a complete compiled example, see [the arguments chapter](/docs/standard/arguments/).

## Source code

- [Args.hpp — public declaration and inline implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Args.hpp)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
- [Concept and complete example](/docs/standard/arguments/)
