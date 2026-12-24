# Completion and cancellation

This route remains available for existing links. [Completion](/docs/standard/completion/) describes a final outcome; [Cancellation](/docs/standard/cancellation/) describes a request that work may observe.

## Cooperative cancellation

A [source and token](/docs/standard/cancellation/) share request state. A request alone does not decide whether the final [Completion](/docs/standard/completion/) is cancelled.

## Callback lifetime and concurrency

[Callback registrations](/docs/standard/cancellation/#callbacks) control notification and require care when cancellation races with teardown. See the [CancellationRegistration API](/docs/reference/standard/types/cancellationregistration/) for exact members.
