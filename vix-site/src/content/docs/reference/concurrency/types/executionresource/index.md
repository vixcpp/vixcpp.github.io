# vix::concurrency::ExecutionResource

Declared in `<vix/concurrency/ExecutionResource.hpp>`. An explicitly owned bounded native execution resource.

## Public declaration

```cpp
class ExecutionResource
{
public:
    struct Options
    {
        std::size_t max_concurrency{1};
        std::size_t max_pending{0};
    };

    [[nodiscard]] static Result<ExecutionResource> create(Options options);
    [[nodiscard]] static Result<ExecutionResource> create();

    ExecutionResource(const ExecutionResource&) = delete;
    ExecutionResource& operator=(const ExecutionResource&) = delete;
    ExecutionResource(ExecutionResource&&) noexcept;
    ExecutionResource& operator=(ExecutionResource&&) = delete;
    ~ExecutionResource();

    template <typename F>
    [[nodiscard]] auto submit(F&& callable)
        -> Result<WorkHandle<typename detail::outcome_traits<
            typename detail::invocation_result<std::decay_t<F>>::type>::value_type>>;

    template <typename F>
    [[nodiscard]] auto submit(WorkOptions options, F&& callable)
        -> Result<WorkHandle<typename detail::outcome_traits<
            typename detail::invocation_result<std::decay_t<F>>::type>::value_type>>;

    [[nodiscard]] Result<void> shutdown() noexcept;
    [[nodiscard]] bool is_shutdown() const noexcept;

private:
    // Owning resource state and implementation access omitted from this excerpt.
};
```

The trailing return type uses implementation traits to normalize the callable's supported outcome. Those `detail` traits are not application extension points.

## Contract

Move-only; construction uses `create()`. One deadline observer accompanies the configured work workers. Submission is capacity-bounded. Shutdown closes admission and waits for quiescence; it can block indefinitely on noncooperative user code. Destruction from an unsafe shutdown context terminates.

Concurrent `submit()` calls on a live resource compete for the same bounded capacity; admission and shutdown closure are synchronized. The caller must not move or destroy the C++ resource object while another thread invokes one of its members. An external `shutdown()` may overlap accepted work and other external shutdown calls; its successful return establishes worker and notification quiescence. `is_shutdown()` only reports admission closure.

## Public interface

| Member | Declaration |
| --- | --- |
| [`create`](#create) | Default or explicit [Options](/docs/reference/concurrency/types/executionresource-options/) configuration. |
| [`construction`](#construction) | Exclusive move construction; copying and move assignment are deleted. |
| [`submit`](#submit) | Accept one callable, optionally with [WorkOptions](/docs/reference/concurrency/types/workoptions/). |
| [`shutdown`](#shutdown) | `Result<void> shutdown() noexcept;` |
| [`is_shutdown`](#is-shutdown) | `bool is_shutdown() const noexcept;` |
| [`destruction`](#destruction) | `~ExecutionResource();` |

## Member contracts

### Create

```cpp
[[nodiscard]] static Result<ExecutionResource> create(Options options);

[[nodiscard]] static Result<ExecutionResource> create();
```

The no-argument overload uses one worker and zero pending slots. Invalid capacity returns [`invalid_configuration`](/docs/reference/concurrency/errors/invalid_configuration/); unsupported native execution returns [`execution_unavailable`](/docs/reference/concurrency/errors/execution_unavailable/); worker or state construction can return [`resource_creation_failed`](/docs/reference/concurrency/errors/resource_creation_failed/).

### Construction

The public declaration above lists each special member separately.

Copying is forbidden. Moving transfers exclusive resource ownership and leaves the source without execution state. Move assignment is deleted.

### Submit

The two template declarations are shown above. The overload without options delegates to `WorkOptions{}`.

Returns `Result<WorkHandle<T>>` on admission. A callable can take `WorkContext&` or no argument and return `T`, `void`, `Result<T>` or `Completion<T>`. The context form wins when both are viable. The callable must be nothrow move constructible and nothrow destructible; a nonvoid successful payload must be nothrow move constructible. References, `Error` as a success payload, and nested `Result` or `Completion` payloads are rejected at compile time. Rvalue callables move only after successful admission; lvalues may be copied before rejection. Invalid resource, closed admission, full capacity, expired deadline and preparation failures return errors. See the [execution model](/docs/domains/concurrency/execution-model/) for state and ordering.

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

```cpp
auto created = vix::concurrency::ExecutionResource::create();

if (created)
{
    auto resource = created.take();
    auto submitted = resource.submit([] { return 42; });

    if (submitted)
    {
        auto completion = submitted.value().take_completion();
        // Inspect both the handle Result and the contained Completion<int>.
    }

    auto stopped = resource.shutdown();
    // Inspect stopped before discarding the resource.
}
```

The [getting started program](/docs/domains/concurrency/getting-started/) handles each outcome and shows the resource's complete lifetime.

## Source code

- [ExecutionResource.hpp: public declaration and inline behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp: native lifecycle and synchronization](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Related documentation

- [Concurrency concepts](/docs/domains/concurrency/)
- [Execution model](/docs/domains/concurrency/execution-model/)
- [Concurrency API reference](/docs/reference/concurrency/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
