# vix::Deadline

**Header:** `<vix/Deadline.hpp>` · **Namespace:** `vix`

## Declaration

```cpp
class Deadline
{
public:
    Deadline() = delete;

    [[nodiscard]] static constexpr Deadline at(MonotonicInstant boundary) noexcept;
    [[nodiscard]] static constexpr std::optional<Deadline>
    try_after(MonotonicInstant start, Duration duration) noexcept;
    [[nodiscard]] static constexpr Deadline after(MonotonicInstant start,
                                                  Duration duration) noexcept;
    [[nodiscard]] static Deadline after(Duration duration) noexcept;

    [[nodiscard]] constexpr MonotonicInstant boundary() const noexcept;
    [[nodiscard]] constexpr bool reached(MonotonicInstant now) const noexcept;
    [[nodiscard]] bool reached() const noexcept;
    [[nodiscard]] constexpr Duration remaining(MonotonicInstant now) const noexcept;
    [[nodiscard]] Duration remaining() const noexcept;

    [[nodiscard]] static constexpr Deadline earlier(Deadline left,
                                                    Deadline right) noexcept;
    [[nodiscard]] static constexpr std::optional<Deadline>
    earliest(std::optional<Deadline> left,
             std::optional<Deadline> right) noexcept;

    [[nodiscard]] friend constexpr auto operator<=>(Deadline,
                                                    Deadline) noexcept = default;

private:
    // Representation and inline definitions omitted from this excerpt.
};
```

A monotonic time boundary, without an active timer.

No default constructor; use `std::optional<Deadline>` for no constraint. Negative and zero relative durations are allowed. A deadline does not interrupt work. The operation consuming it must enforce it.

## Contract

| Aspect | Behavior |
| --- | --- |
| Representation | An absolute `MonotonicInstant` boundary; default construction is deleted. |
| Construction | `at` accepts a boundary; `after` adds a signed `Duration`, optionally reading the clock; `try_after` returns `nullopt` on overflow. |
| Return | `reached` tests an explicit or current observation; `remaining` returns zero at or after the boundary. |
| Combination | `earlier` chooses between two deadlines; `earliest` combines optional constraints and returns `nullopt` when neither exists. |
| Failure | Unchecked construction or an unrepresentable remaining difference terminates. |
| Enforcement | A deadline has no timer or cancellation side effect. The consuming operation chooses how to enforce it. |

## Public interface

| Member | Declaration and behavior |
| --- | --- |
| [`at`](#at) | `static Deadline at(MonotonicInstant) noexcept`: Create an absolute boundary. |
| [`try_after`](#try-after) | `static std::optional<Deadline> try_after(MonotonicInstant, Duration) noexcept`: Create a relative boundary, returning nullopt on overflow. |
| [`after`](#after) | Create a relative boundary; the one-argument overload reads the clock. Overflow terminates. |
| [`boundary`](#boundary) | `MonotonicInstant boundary() const noexcept`: Return boundary without reading the clock. |
| [`reached`](#reached) | Whether an explicit or current observation is at or beyond the boundary. |
| [`remaining`](#remaining) | Nonnegative remaining interval, zero after the boundary; an unrepresentable difference terminates. |
| [`earlier`](#earlier) | `static Deadline earlier(Deadline, Deadline) noexcept`: Return the earlier boundary. |
| [`earliest`](#earliest) | `static std::optional<Deadline> earliest(std::optional<Deadline>, std::optional<Deadline>) noexcept`: Choose the earliest available constraint, or nullopt. |
| [`operator_compare`](#operator-compare) | `operator<=>(Deadline, Deadline)`: Order boundaries. |

## Member contracts

### At

`static Deadline at(MonotonicInstant) noexcept`

Create an absolute boundary.

### Try After

`static std::optional<Deadline> try_after(MonotonicInstant, Duration) noexcept`

Create a relative boundary, returning nullopt on overflow.

### After

```cpp
[[nodiscard]] static constexpr Deadline after(
    MonotonicInstant start, Duration duration) noexcept;

[[nodiscard]] static Deadline after(Duration duration) noexcept;
```

Create relative boundary; second overload reads the clock. Overflow terminates.

### Boundary

`MonotonicInstant boundary() const noexcept`

Return boundary without reading the clock.

### Reached

```cpp
[[nodiscard]] constexpr bool reached(MonotonicInstant now) const noexcept;

[[nodiscard]] bool reached() const noexcept;
```

Whether an explicit or current observation is at or beyond boundary.

### Remaining

```cpp
[[nodiscard]] constexpr Duration remaining(MonotonicInstant now) const noexcept;

[[nodiscard]] Duration remaining() const noexcept;
```

Nonnegative remaining interval, zero after boundary; unrepresentable difference terminates.

### Earlier

`static Deadline earlier(Deadline, Deadline) noexcept`

Return the earlier boundary.

### Earliest

`static std::optional<Deadline> earliest(std::optional<Deadline>, std::optional<Deadline>) noexcept`

Choose the earliest available constraint, or nullopt.

### Operator Compare

`operator<=>(Deadline, Deadline)`

Order boundaries.

## Example

The explicit observation keeps both checks tied to the same clock reading:

```cpp
const auto now = vix::MonotonicClock::now();
const auto limit = vix::Deadline::try_after(
    now, vix::Duration::seconds(5));

if (limit && !limit->reached(now))
{
    const auto budget = limit->remaining(now);
    // Pass budget or limit to an operation that enforces it.
}
```

`Deadline` itself does not schedule a timer. See [time and deadlines](/docs/standard/time/) for a complete program.

## Source code

- [Deadline.hpp: public declaration and inline implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/Deadline.hpp#L91)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
- [Concept and complete example](/docs/standard/time/)
