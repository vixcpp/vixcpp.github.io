# vix::ErrorIdentity

**Header:** `<vix/ErrorIdentity.hpp>` · **Namespace:** `vix`

## Declaration

```cpp
class ErrorIdentity
{
public:
    ErrorIdentity() = delete;

    template <detail::static_domain_literal Domain>
    [[nodiscard]] static consteval ErrorIdentity define(std::uint32_t code);

    [[nodiscard]] constexpr std::string_view domain() const noexcept;
    [[nodiscard]] constexpr std::uint32_t code() const noexcept;

    friend constexpr bool operator==(ErrorIdentity,
                                     ErrorIdentity) noexcept = default;

private:
    // Representation and inline definitions omitted from this excerpt.
};
```

Stable operational error identity: a domain and a code.

The domain is a static string literal; its view remains valid for the program lifetime. There is no default constructor. An empty domain or zero code is rejected in constant evaluation. An identity has no success state.

## Contract

| Aspect | Behavior |
| --- | --- |
| Template and parameters | `define<"domain">(code)` takes a nonempty compile-time domain literal and nonzero `std::uint32_t` code. |
| Return | `domain()` returns a static-lifetime `std::string_view`; `code()` returns the numeric code. |
| Failure | An empty domain or zero code makes constant evaluation ill-formed. There is no default or success identity. |
| Comparison | `operator==` compares both domain and code. Codes from different domains are independent. |
| Ownership | The domain literal has static storage; no dynamic allocation occurs for identity values. |

## Public interface

| Member | Declaration and behavior |
| --- | --- |
| [`define`](#define) | `template <static_domain_literal Domain> static consteval ErrorIdentity define(std::uint32_t code)`: Create an identity at compile time. |
| [`domain`](#domain) | `std::string_view domain() const noexcept`: Static-lifetime domain string. |
| [`code`](#code) | `std::uint32_t code() const noexcept`: Nonzero code, meaningful within its domain. |
| [`operator_equal`](#operator-equal) | `bool operator==(ErrorIdentity, ErrorIdentity) noexcept`: Compare both domain and code. |

## Member contracts

### Define

```cpp
template <detail::static_domain_literal Domain>
[[nodiscard]] static consteval ErrorIdentity define(std::uint32_t code);
```

Create an identity at compile time.

### Domain

`std::string_view domain() const noexcept`

Static-lifetime domain string.

### Code

`std::uint32_t code() const noexcept`

Nonzero code, meaningful within its domain.

### Operator Equal

`bool operator==(ErrorIdentity, ErrorIdentity) noexcept`

Compare both domain and code.


## Special members

### Default Construction

`ErrorIdentity() = delete;`

Default construction is deleted; use define().

## Example

```cpp
constexpr auto unavailable =
    vix::ErrorIdentity::define<"example.operation">(1);

static_assert(unavailable.domain() == "example.operation");
static_assert(unavailable.code() == 1);
```

Use the domain and numeric code for program decisions. [Results and errors](/docs/standard/results-errors/) shows an identity inside an `Error`.

## Source code

- [ErrorIdentity.hpp: public declaration and inline implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/ErrorIdentity.hpp#L80)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
- [Concept and complete example](/docs/standard/results-errors/)
