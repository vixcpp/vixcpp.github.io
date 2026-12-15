# WebAssembly — WASI Preview 2

The WebAssembly target discussed in this documentation is **WASI Preview 2**, represented by `wasm32-wasip2`. It is not an assertion that the public Vix Network Domain can open raw TCP sockets in arbitrary web browsers, nor is it equivalent to native Linux with a smaller executable file. WASI applications run under a host that provides specific interfaces and decides which capabilities the component may use. The host's permission policy is part of the deployment contract, so a program can be correctly compiled and still be denied file or network access at runtime.

## Runtime and host configuration

A compatible component-model host such as an appropriately configured Wasmtime runtime can execute a qualifying WASI Preview 2 component. Exactly how the host grants preopened directories, network address access and other resources depends on that host and version; do not copy native `sudo` commands into a generic WASI conceptual tutorial. Document the target triple and the host invocation used in each verified test. A runtime diagnostic reporting missing capabilities is a deployment error to investigate, not proof that the program's C++ error model is invalid.

## Filesystem and capability limits

Path syntax, `Result` and bounded reads remain useful, but access to the host filesystem is not automatic. A WASI host may give a component access only to explicitly selected directories, and access outside those preopened locations should not be promised even when the path text looks valid. Programs should state which directories are inputs and outputs, then handle denied operations through the Files Domain's observable error contract. This model is a security feature of the host environment, not a Vix-specific replacement for native filesystem permissions.

## Cooperative network progress

The Network Domain provides a cooperative provider suited to environments where it cannot rely on native background reactor threads. Operations advance through explicit `poll()` progress under the provider's ownership and thread-affinity rules; ability to create the provider still does not grant permission to bind or connect to a socket. A WASI host may restrict address classes, inbound listeners or outbound destinations, and a compatible runtime's configuration must be read before claiming those operations are available. Browser WebAssembly does not inherently expose the same WASI socket model, so do not present a TCP example as ordinary browser JavaScript interoperability.

## Unsupported Process and Concurrency execution

The admitted Process Domain has a WASI-specific unsupported implementation for native child creation. Similarly, `ExecutionResource::create()` reports `errors::execution_unavailable` under the current WASI Preview 2 Concurrency implementation; no native worker pool should be inferred. The Standard's cancellation, time, result and completion vocabulary does not change this capability boundary. If an application's architecture requires separate processes or native workers, it must select a supporting target or design an explicit host-provided alternative rather than assuming the runtime will emulate it.

## Verifying a component

Qualify a build in stages: compile for `wasm32-wasip2`, verify linking against the admitted exports, launch it under a compatible host, supply only the intended capabilities and capture observed stdout, stderr and exit status. Repeat a negative test with a capability withheld to check that the program handles the denied operation rather than crashing or silently using a different host path. These checks are distinct from testing native Linux behavior, and the host-version/permission details should accompany any reproducible command. Read [Portability](/docs/portability), [Files](/docs/domains/files) and [Network](/docs/domains/network) for adjacent contracts.
