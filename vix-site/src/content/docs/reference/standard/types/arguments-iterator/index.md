# vix::Arguments::iterator

Declared in `<vix/Args.hpp>`.

## Declaration

```cpp
class iterator;
```

Forward iterator over borrowed argument strings.

The default iterator is empty. Dereferencing or advancing an end or empty iterator terminates. The underlying `argv` storage must outlive each returned view.

## Contract

| Aspect | Behavior |
| --- | --- |
| Return | Dereference yields a borrowed `std::string_view`; pre/postincrement advances through user arguments. |
| Preconditions | Dereference and increment require a non-end iterator and valid current pointer. |
| Ownership and lifetime | Iterators retain pointer positions into the caller-owned `argv` array. |
| Thread safety | Independent reads need stable `argv` storage; mutation requires synchronization. |
| Failure | Invalid dereference or increment terminates; no recoverable error value is returned. |

## Public interface

| Member | Declaration and behavior |
| --- | --- |
| [`iterator`](#iterator) | `iterator() noexcept; iterator(char* const* position, char* const* end) noexcept` — Construct an empty iterator or an iterator over the underlying pointer range. |
| [`operator_star`](#operator-star) | `std::string_view operator*() const noexcept` — View the current argument. |
| [`operator_increment`](#operator-increment) | `iterator& operator++() noexcept; iterator operator++(int) noexcept` — Advance to the next argument; advancing past end terminates. |
| [`operator_equal`](#operator-equal) | `bool operator==(const iterator&, const iterator&) noexcept` — Compare iterator positions. |

## Member contracts

### Iterator

`iterator() noexcept; iterator(char* const* position, char* const* end) noexcept`

Construct an empty iterator or an iterator over the underlying pointer range.

### Operator Star

`std::string_view operator*() const noexcept`

View the current argument.

### Operator Increment

`iterator& operator++() noexcept; iterator operator++(int) noexcept`

Advance to the next argument; advancing past end terminates.

### Operator Equal

`bool operator==(const iterator&, const iterator&) noexcept`

Compare iterator positions.

## Iterator aliases

`value_type` is `std::string_view`; `difference_type` is `std::ptrdiff_t`; both `iterator_concept` and `iterator_category` are `std::forward_iterator_tag`.

## Example

For a complete compiled example, see [the arguments chapter](/docs/standard/arguments/).

## Source code

- [Args.hpp — public declaration and inline implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Args.hpp)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
- [Concept and complete example](/docs/standard/arguments/)
