# Results and errors

This route remains available for existing links. The two subjects have separate guides:

## Return and inspect a result

Use [Results](/docs/standard/results/) to design functions that return either a value or a recoverable operational failure. [Ownership](/docs/standard/results/ownership/) explains borrowing, moving and one-shot consumption.

## Error identities and context

Use [Errors](/docs/standard/errors/) for domains, codes and application-defined identities. [Context and causes](/docs/standard/errors/context-and-causes/) explain how to preserve information across layers.

## Distinguish failure channels

[Result propagation](/docs/standard/results/error-propagation/) distinguishes a returned error from a C++ exception or contract violation. The exact declarations are in the [Result](/docs/reference/standard/types/result/) and [Error](/docs/reference/standard/types/error/) references.
