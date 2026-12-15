# vix::network::Operation<T>

**Header:** `<vix/network/Operation.hpp>` · **Namespace:** `vix::network`

Move-only, single-consumer lazy asynchronous operation template. T is the successful completion value; void is supported.

## Public declaration and members

```cpp
template <class T> class Operation;
```

`T` is the successful result type of the operation; `void` is supported. The nested awaiter’s `detail`-typed fields are public for the coroutine machinery, not stable transport extension points.

| Member | Observable contract |
| --- | --- |
| [`Operation(Operation &&) noexcept = default`](#move-constructor) | Transfers operation state and starter; the source must not be consumed again. |
| [`Operation(const Operation &) = delete`](#copy-constructor) | Copying is unavailable; an operation has one consuming owner. |
| [`Operation &operator=(Operation &&) = delete`](#move-assignment) | Move assignment is unavailable. |
| [`Operation &operator=(const Operation &) = delete`](#copy-assignment) | Copy assignment is unavailable. |
| [`Awaiter operator co_await() &&`](#co-await-rvalue) | Consumes an rvalue operation, registers the awaiting coroutine and starts the operation. |
| [`Awaiter operator co_await() & = delete`](#co-await-lvalue) | An lvalue operation cannot be awaited directly; move an explicitly stored operation when consuming it. |

### Move constructor

```cpp
Operation(Operation &&) noexcept = default;
```

Transfers operation state and starter; the source must not be consumed again.

### Copy constructor

```cpp
Operation(const Operation &) = delete;
```

Copying is unavailable; an operation has one consuming owner.

### Move assignment

```cpp
Operation &operator=(Operation &&) = delete;
```

Move assignment is unavailable.

### Copy assignment

```cpp
Operation &operator=(const Operation &) = delete;
```

Copy assignment is unavailable.

### Co await rvalue

```cpp
Awaiter operator co_await() &&;
```

Consumes an rvalue operation, registers the awaiting coroutine and starts the operation.

### Co await lvalue

```cpp
Awaiter operator co_await() & = delete;
```

An lvalue operation cannot be awaited directly; move an explicitly stored operation when consuming it.

## Consumption and lifetime contract

Creation is lazy. A temporary may be passed to `run()` or awaited by a coroutine; an lvalue requires an explicit move. It has one consumer and produces one terminal `Completion<T>`. An incomplete started awaiter and its borrowed buffers must remain alive. Completion may occur during startup, so awaiting need not entail a lasting suspension. `Operation` does not itself own the caller’s send or receive bytes.


## Example

[The loopback exchange](/docs/domains/network/getting-started/) consumes connect, accept, send and receive operations through `run()`.

## Source code

- [Operation.hpp — public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Operation.hpp)
- [Network.cpp — public operation implementations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp)
- [Engine.cpp — operation progression and shutdown](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/providers-and-progress/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
