## Work and results {#work-and-results}

An [`ExecutionResource::submit()`](/docs/reference/concurrency/types/executionresource/#submit) call makes an admission decision. Its `Result<WorkHandle<T>>` answers whether the resource accepted ownership of a callable. It does not report whether that callable succeeded. A worker later invokes the callable, destroys it and its captures, and publishes one [`Completion<T>`](/docs/reference/standard/types/completion/). The handle observes that publication; all copies share the same work and the same one-shot completion.

### Choose a callable {#work-and-results--choose-a-callable}

A callable takes no arguments or accepts a [`WorkContext&`](/docs/reference/concurrency/types/workcontext/). If both calls are valid, the context form is selected. Pass an lvalue to copy the callable during preparation, or an rvalue to move it only after admission. A rejected submission caused by capacity, shutdown or an expired deadline leaves an rvalue callable uninvoked and unmoved; preparing an lvalue may already have copied it. Capture by value for independently owned data, by move for exclusive ownership, or by reference only when an external owner can keep the referent alive until terminal publication.

| Callable return | Published outcome |
| --- | --- |
| `T` | Successful `Completion<T>`. |
| `void` | Successful `Completion<void>`. |
| [`Result<T>`](/docs/reference/standard/types/result/) or `Result<void>` | Success or failure with the same value or error. |
| `Completion<T>` or `Completion<void>` | The callable's success, failure or cancellation. |

The callable must be nothrow movable and nothrow destructible. A non-void success value must be nothrow movable. Reference returns, `Error` as successful data, and nested Result/Completion payloads are rejected at compile time. These requirements apply even when a particular invocation would return an error. A catchable exception leaving the callable becomes a failed completion with [`worker_exception`](/docs/reference/concurrency/errors/worker_exception/) in an exception-enabled build; it is distinct from a failed submission.

### Observe before consuming {#work-and-results--observe-before-consuming}

[`WorkHandle<T>::valid()`](/docs/reference/concurrency/types/workhandle/#valid) distinguishes a handle with shared state from a default or moved-from handle. [`ready()`](/docs/reference/concurrency/types/workhandle/#ready) observes terminal publication without taking the value. [`wait()`](/docs/reference/concurrency/types/workhandle/#wait) blocks until publication and returns `Result<void>` about observation, not about the callable's success. A worker of the same resource cannot wait on unfinished work through this API: the operation returns [`would_deadlock`](/docs/reference/concurrency/errors/would_deadlock/).

[`try_take_completion()`](/docs/reference/concurrency/types/workhandle/#try-take-completion) has three layers to inspect: an outer observation error, an empty optional while unfinished, or an optional holding the transferred completion. [`take_completion()`](/docs/reference/concurrency/types/workhandle/#take-completion) waits and returns an outer `Result<Completion<T>>`. Inspect that result, then inspect the completion status, then take a successful value. A second consumer, even through another copy of the handle, receives [`completion_already_taken`](/docs/reference/concurrency/errors/completion_already_taken/). Copying a handle duplicates neither the work nor the result.

```text
create: Result<ExecutionResource>     resource creation
submit: Result<WorkHandle<T>>         bounded admission
wait:   Result<void>                  terminal observation
consume: Result<Completion<T>>       unique transfer
         Completion<T>               callable outcome
```

A `Completion<T>` owns its active value or error. [`Completion<T>::take()`](/docs/reference/standard/types/completion/#take) transfers a successful value, including a `std::unique_ptr<T>` or `std::vector<T>`. Keep the completion alive until this transfer. If work returns a borrowed pointer or view as its value, the program must separately keep the referent alive. [Results and notifications](/docs/domains/concurrency/#results-and-notifications) explains why callback completion has another observation boundary.

### After shutdown {#work-and-results--after-shutdown}

A successful [`shutdown()`](/docs/reference/concurrency/types/executionresource/#shutdown) leaves existing handles available for observation and consumption. Pending work may be cancelled; running work may return its own result after observing cancellation. Read the actual completion instead of assuming all work succeeded or all work was cancelled. The [practical examples](/docs/domains/concurrency/#practical-examples) exercise the result layers with real programs.
