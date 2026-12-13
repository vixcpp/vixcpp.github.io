# Concurrency

The Concurrency Domain supplies execution resources and coordination facilities used by applications and other Domains. A bounded execution resource limits the number of queued and running tasks under its configured policy, helping a server avoid one thread per connection or an unbounded work queue.

Cooperative cancellation informs work that it should stop. It cannot safely interrupt an arbitrary running C++ handler. A caller should retain ownership until the work has retired, and shutdown must report incomplete work rather than detaching a handler that still accesses owned resources.

Concurrency primitives make ordering possible; they do not automatically establish an application's data-race freedom. Ownership, synchronization, and completion still require explicit design and verification.
