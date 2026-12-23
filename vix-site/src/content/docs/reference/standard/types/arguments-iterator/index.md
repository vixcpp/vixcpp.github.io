# vix::Arguments::iterator

**Header:** `<vix/Args.hpp>` · **Namespace:** `vix` · **Owning type:** [`Arguments`](/docs/reference/standard/types/arguments/)

## Declaration

Public interface excerpt; inline bodies and private pointers are omitted.

```cpp
class iterator
{
public:
    using value_type = std::string_view;
    using difference_type = std::ptrdiff_t;
    using iterator_concept = std::forward_iterator_tag;
    using iterator_category = std::forward_iterator_tag;

    iterator() noexcept = default;
    iterator(char *const *position, char *const *end) noexcept;
    [[nodiscard]] value_type operator*() const noexcept;
    iterator &operator++() noexcept;
    iterator operator++(int) noexcept;
    friend bool operator==(const iterator &, const iterator &) noexcept = default;
};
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
| [`iterator`](#iterator) | Default construction makes an empty iterator. The two-pointer constructor borrows a range. |
| [`operator_star`](#operator-star) | `std::string_view operator*() const noexcept`: View the current argument. |
| [`operator_increment`](#operator-increment) | Preincrement and postincrement advance to the next argument; advancing past end terminates. |
| [`operator_equal`](#operator-equal) | `bool operator==(const iterator&, const iterator&) noexcept`: Compare iterator positions. |

## Member contracts

### Iterator

```cpp
iterator() noexcept = default;

iterator(char *const *position, char *const *end) noexcept;
```

Construct an empty iterator or an iterator over the underlying pointer range.

### Operator Star

`std::string_view operator*() const noexcept`

View the current argument.

### Operator Increment

```cpp
iterator &operator++() noexcept;

iterator operator++(int) noexcept;
```

Advance to the next argument; advancing past end terminates.

### Operator Equal

`bool operator==(const iterator&, const iterator&) noexcept`

Compare iterator positions.

## Iterator aliases

`value_type` is `std::string_view`; `difference_type` is `std::ptrdiff_t`; both `iterator_concept` and `iterator_category` are `std::forward_iterator_tag`.

## Example

Given a live `vix::Arguments arguments` view:

```cpp
auto current = arguments.begin();

if (current != arguments.end())
{
    std::string_view first_argument = *current;
}
```

The view returned by dereference borrows the original `argv` storage. Comparing iterators does not validate or extend that storage's lifetime. See [command-line arguments](/docs/standard/arguments/).

## Source code

- [Args.hpp: nested public iterator and inline implementation](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/standard/include/vix/Args.hpp#L51)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
- [Concept and complete example](/docs/standard/arguments/)
