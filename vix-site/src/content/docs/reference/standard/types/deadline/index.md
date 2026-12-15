# vix::Deadline

Declared in `<vix/Deadline.hpp>`.

## Declaration

```cpp
class Deadline;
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
| [`at`](#at) | `static Deadline at(MonotonicInstant) noexcept` — Create an absolute boundary. |
| [`try_after`](#try-after) | `static std::optional<Deadline> try_after(MonotonicInstant, Duration) noexcept` — Create a relative boundary, returning nullopt on overflow. |
| [`after`](#after) | `static Deadline after(MonotonicInstant, Duration) noexcept; static Deadline after(Duration) noexcept` — Create relative boundary; second overload reads the clock. Overflow terminates. |
| [`boundary`](#boundary) | `MonotonicInstant boundary() const noexcept` — Return boundary without reading the clock. |
| [`reached`](#reached) | `bool reached(MonotonicInstant) const noexcept; bool reached() const noexcept` — Whether an explicit or current observation is at or beyond boundary. |
| [`remaining`](#remaining) | `Duration remaining(MonotonicInstant) const noexcept; Duration remaining() const noexcept` — Nonnegative remaining interval, zero after boundary; unrepresentable difference terminates. |
| [`earlier`](#earlier) | `static Deadline earlier(Deadline, Deadline) noexcept` — Return the earlier boundary. |
| [`earliest`](#earliest) | `static std::optional<Deadline> earliest(std::optional<Deadline>, std::optional<Deadline>) noexcept` — Choose the earliest available constraint, or nullopt. |
| [`operator_compare`](#operator-compare) | `operator<=>(Deadline, Deadline)` — Order boundaries. |

## Member contracts

### At

`static Deadline at(MonotonicInstant) noexcept`

Create an absolute boundary.

### Try After

`static std::optional<Deadline> try_after(MonotonicInstant, Duration) noexcept`

Create a relative boundary, returning nullopt on overflow.

### After

`static Deadline after(MonotonicInstant, Duration) noexcept; static Deadline after(Duration) noexcept`

Create relative boundary; second overload reads the clock. Overflow terminates.

### Boundary

`MonotonicInstant boundary() const noexcept`

Return boundary without reading the clock.

### Reached

`bool reached(MonotonicInstant) const noexcept; bool reached() const noexcept`

Whether an explicit or current observation is at or beyond boundary.

### Remaining

`Duration remaining(MonotonicInstant) const noexcept; Duration remaining() const noexcept`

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

For a complete compiled example, see [the time chapter](/docs/standard/time/).

## Source code

- [Deadline.hpp — public declaration and inline implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Deadline.hpp)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
- [Concept and complete example](/docs/standard/time/)
