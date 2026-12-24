# vix::ErrorIdentity

**Header:** `<vix/ErrorIdentity.hpp>` · **Namespace:** `vix` · **Category:** public value type

An operational error identity combines a domain and a nonzero code. The identity contains no success state and no human-readable message.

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
    friend constexpr bool operator==(ErrorIdentity, ErrorIdentity) noexcept = default;
};
```

The declaration omits private representation. Copy and move construction/assignment remain implicitly available. `ErrorIdentity()` is deleted; no runtime-domain constructor is public.

## Contract

| Property | Meaning |
| --- | --- |
| Equality | Both the domain contents and code must match. The domain view is compared as a string, not by pointer identity. |
| Domain lifetime | The template argument's literal storage persists for the program lifetime. An identity copy does not allocate domain storage. |
| Stability | A published pair should keep its assigned meaning. Vix cannot detect semantic collisions between independent libraries. |
| Thread safety | Independent values and immutable shared values may be read concurrently. Synchronize writes to the same object. |

## Public interface

| Member | Purpose |
| --- | --- |
| [`define`](#define) | Define a compile-time identity. |
| [`domain`](#domain) | Borrow the static domain string. |
| [`code`](#code) | Read the code within that domain. |
| [`operator==`](#operator-equal) | Compare the complete identity. |

## Member contracts

### Define

```cpp
template <detail::static_domain_literal Domain>
[[nodiscard]] static consteval ErrorIdentity define(std::uint32_t code);
```

`Domain` must be a nonempty static string literal. `code` is converted to `std::uint32_t` by C++ parameter passing and must then be nonzero. The call is evaluated at compile time; a runtime value is ill-formed. The implementation checks only literal length and nonzero converted code. It does not validate a domain naming grammar, detect embedded NUL or reserve names globally. Negative and oversized arguments can convert to another nonzero code: validate the numeric value intended by the library author. An empty domain or converted zero is rejected during compilation. No dynamic allocation is needed for the domain.

### Domain

```cpp
[[nodiscard]] constexpr std::string_view domain() const noexcept;
```

Returns a view of the domain literal. The view itself is a value, and its characters remain valid for the program lifetime, independently of this particular identity object. It may include embedded NUL bytes if the literal did.

### Code

```cpp
[[nodiscard]] constexpr std::uint32_t code() const noexcept;
```

Returns the nonzero stored code. Codes are meaningful only with their domains.

### Operator Equal

```cpp
friend constexpr bool operator==(ErrorIdentity, ErrorIdentity) noexcept = default;
```

Returns true exactly when domain string contents and codes match. C++20 can synthesize `!=` from this equality operator. No ordering or hash operation is provided.

## Special members

### Default Construction

```cpp
ErrorIdentity() = delete;
```

An identity cannot represent “not yet chosen.” Copying and assigning an existing identity are available and preserve domain and code.

## Example

```cpp
constexpr auto not_found = vix::ErrorIdentity::define<"example.files">(1);
static_assert(not_found.domain() == "example.files");
static_assert(not_found.code() == 1);
```

This is an excerpt with `<vix/ErrorIdentity.hpp>`. See the [complete identity program](/docs/standard/errors/identities/).

## Source code

- [Public declaration and inline implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/ErrorIdentity.hpp#L80)

## See also

- [Error](/docs/reference/standard/types/error/)
- [Defining domains](/docs/standard/errors/defining-domains/)
