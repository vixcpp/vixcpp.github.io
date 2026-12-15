# Publishing packages

Publishing is a distribution workflow rather than a guarantee of immediate public discoverability. A package author must describe the package according to the actual Vix 3 manifest and publishing contract, validate its build inputs and decide which platforms or native dependencies the published artifact supports. Vix provides `vix publish` as the publishing command, but successful local submission does not independently prove that every public website, search index or registry listing has already indexed the package. Those service behaviors must be verified against the configured Registry authority.

## Prepare an auditable package

Before publishing, run the project tests and compile the intended public interfaces with a clean dependency state. Ensure licenses are correct, examples use only public headers and the package does not rely on undeclared system facilities. Record the package's declared dependencies and target requirements so another developer can determine whether it is compatible with their platform. When publishing headers whose functions have compiled implementations, verify that the package includes the necessary build targets rather than shipping declarations with unresolved symbols.

## Use the publishing command

```bash title="Terminal — command entry point"
vix publish
```

This page does not invent flags, credentials, manifest fields, success messages or server acceptance codes. Those details must be derived from `vix publish --help`, the admitted manifest schema and an actual configured publishing authority during validation. If publication fails, distinguish a local packaging validation error from authentication failure, network failure and Registry rejection; each requires a different correction. Do not tell readers to retry blindly when a manifest itself is invalid.

## Verify consumers can find and use it

After a successful submission, confirm that the configured Registry exposes the package through its intended supported discovery or installation workflow. A package may be accepted by an API without immediately appearing in a public index or search page, so record both facts independently. Test installation into a clean consumer project using the published package identifier and verify the target links and runs under a supported platform. See [Dependencies](/docs/projects/dependencies) and the [CLI reference](/docs/reference/cli) for the other half of this lifecycle.
