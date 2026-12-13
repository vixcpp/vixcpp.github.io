# Process

The Process Domain starts native child programs using an executable and an argument vector. Keeping those values structured avoids shell evaluation for ordinary execution. The domain also observes exit status, output, cancellation, and the ownership of child and descendant processes where the host supports those controls.

A program can inherit its environment and working directory, or apply explicit overrides for a particular child. Cancellation of the parent operation does not prove the child exited successfully. Use the returned completion and process evidence to distinguish normal exit, signal termination, and user interruption.

Native process creation is not available in every environment. A WebAssembly host, for example, must explicitly provide the relevant capability before a process operation can be expected to work. The [platform guide](/docs/platforms/) records the current scope.
