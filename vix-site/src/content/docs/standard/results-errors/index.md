# Results and errors

Results describe an operation's outcome; errors describe why an operation failed. Start with the guide that answers your question:

## Return and inspect a result

Use [Results](/docs/standard/results/) to design functions that return a value or a recoverable failure. [Results without values](/docs/standard/results/result-void/) covers `Result<void>`; [ownership](/docs/standard/results/ownership/) explains borrowing and consumption.

## Error identities and context

Use [Errors](/docs/standard/errors/) for domains, codes and application-defined identities. [Context and causes](/docs/standard/errors/context-and-causes/) explain diagnostic information across layers.

## Distinguish failure channels

[Result propagation](/docs/standard/results/error-propagation/) shows how a caller handles or forwards an error. [Contract violations](/docs/standard/results/contract-violations/) distinguish invalid access from operational failure. Exact declarations are in the [`Result<T>`](/docs/reference/standard/types/result/), [`Result<void>`](/docs/reference/standard/types/result-void/) and [Error](/docs/reference/standard/types/error/) references.
