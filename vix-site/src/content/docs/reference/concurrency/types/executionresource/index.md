# vix::concurrency::ExecutionResource

Declared in `<vix/concurrency/ExecutionResource.hpp>`. An explicitly owned bounded native execution resource.

## Contract

Move-only; construction uses `create()`. One deadline observer accompanies the configured work workers. Submission is capacity-bounded. Shutdown closes admission and waits for quiescence; it can block indefinitely on noncooperative user code. Destruction from an unsafe shutdown context terminates.

## Public interface

| Member | Declaration |
| --- | --- |
| [`create`](#create) | `static Result<ExecutionResource> create(); static Result<ExecutionResource> create(Options options);` |
| [`construction`](#construction) | `ExecutionResource(const ExecutionResource&) = delete; ExecutionResource(ExecutionResource&&) noexcept; ExecutionResource& operator=(const ExecutionResource&) = delete; ExecutionResource& operator=(ExecutionResource&&) = delete;` |
| [`submit`](#submit) | `template <typename F> auto submit(F&& callable); template <typename F> auto submit(WorkOptions options, F&& callable);` |
| [`shutdown`](#shutdown) | `Result<void> shutdown() noexcept;` |
| [`is_shutdown`](#is-shutdown) | `bool is_shutdown() const noexcept;` |
| [`destruction`](#destruction) | `~ExecutionResource();` |

## Member contracts

### Create

`static Result<ExecutionResource> create(); static Result<ExecutionResource> create(Options options);`

The no-argument overload uses one worker and zero pending slots. Invalid capacity returns [`invalid_configuration`](/docs/reference/concurrency/errors/invalid_configuration/); unsupported native execution returns [`execution_unavailable`](/docs/reference/concurrency/errors/execution_unavailable/); worker or state construction can return [`resource_creation_failed`](/docs/reference/concurrency/errors/resource_creation_failed/).

### Construction

`ExecutionResource(const ExecutionResource&) = delete; ExecutionResource(ExecutionResource&&) noexcept; ExecutionResource& operator=(const ExecutionResource&) = delete; ExecutionResource& operator=(ExecutionResource&&) = delete;`

Copying is forbidden. Moving transfers exclusive resource ownership and leaves the source without execution state. Move assignment is deleted.

### Submit

`template <typename F> auto submit(F&& callable); template <typename F> auto submit(WorkOptions options, F&& callable);`

Returns `Result<WorkHandle<T>>` on admission. A callable can take `WorkContext&` or no argument and return `T`, `void`, `Result<T>` or `Completion<T>`. The context form wins when both are viable. Rvalue callables move only after successful admission; lvalues may be copied before rejection. Invalid resource, closed admission, full capacity, expired deadline and preparation failures return errors. See the execution model for state and ordering.

### Shutdown

`Result<void> shutdown() noexcept;`

Closes admission, cancels pending work, requests cancellation of running work, drains notifications and joins threads. Concurrent external calls converge. Returns context-specific shutdown errors when called from an unsafe thread or callback. May wait indefinitely for uncooperative user code.

### Is Shutdown

`bool is_shutdown() const noexcept;`

Reports admission closure or moved-from state. Does not prove quiescence.

### Destruction

`~ExecutionResource();`

Performs shutdown if ownership remains. Unsafe destruction is fatal because the destructor cannot report a shutdown error.

## Example

See [the complete program](/docs/domains/concurrency/getting-started/) and [execution model](/docs/domains/concurrency/execution-model/) for locally executed examples and lifecycle rules.

## Source code

- [ExecutionResource.hpp — public declaration and inline behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp — native lifecycle and synchronization](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Related documentation

- [Concurrency concepts](/docs/domains/concurrency/)
- [Execution model](/docs/domains/concurrency/execution-model/)
- [Concurrency API reference](/docs/reference/concurrency/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
