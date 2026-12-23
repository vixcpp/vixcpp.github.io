# Migrate from Vix 2.x to Vix 3.x

Vix 3.x is the current generation of Vix. Vix 2.x is no longer maintained or supported. An existing Vix 2 application cannot run unchanged on Vix 3: its application model, interfaces and development workflow differ. Ordinary C++ code that does not depend on those interfaces may be reusable.

## Why Vix changed

Vix 2 combined a C++ development environment with many application facilities: project creation, dependencies, runtime modules, web services, testing and deployment. This made the responsibilities of the platform's foundations difficult to define and tied general C++ development to application-specific concerns.

We organized Vix 3 around the [Standard](/docs/standard/), [Domains](/docs/domains/), [Toolchain](/docs/toolchain/), [Registry](/docs/toolchain/registry/) and reusable packages. Domains can be used according to their own dependencies. The Toolchain builds native projects without imposing a web application model. Web-specific application facilities can develop separately. This changes what a project declares, how dependencies are resolved and which interfaces source code uses.

The [Vix 2.9.0 README](https://github.com/vixcpp/vix/blob/v2.9.0/README.md) describes the earlier platform and its workflows. The [historical documentation](https://github.com/vixcpp/vix/tree/v2.9.0/docs) covers additional Vix 2 topics. [Vix 2.9.0 releases](https://github.com/vixcpp/vix/releases/tag/v2.9.0) and the [distribution archive](/downloads/archive/) provide historical artifacts. The [Vix 3 release history](/releases/) describes the current generation.

## Choose a path

### Keep Vix 2 for an existing application

You can keep an isolated Vix 2 distribution and its matching SDK to maintain an existing application while planning a migration. This does not restore maintenance or support: do not expect fixes or new Vix 2 releases. Preserve the source, dependencies, build configuration and exact installation needed to reproduce the application. Check which `vix` executable your shell selects before building.

### Move to Vix 3

Plan this as a project migration, not an executable replacement or automatic manifest conversion. Inventory the application's Vix 2 interfaces, modules, packages, generated files, CMake configuration, CI tasks and deployment assumptions. Identify independent C++ code you can retain. Rework the remaining code against Vix 3 interfaces or another suitable application layer.

| Earlier project concern | Vix 3 direction |
| --- | --- |
| `vix.app`, modules and generated application build | Define native targets and sources in [`vix.toml`](/docs/toolchain/manifests/vix-toml/). External CMake projects use a separate compatibility path. |
| Resolved dependencies and SDK profiles | Declare available packages through [dependency management](/docs/toolchain/dependencies/) and review [`vix.lock`](/docs/toolchain/manifests/vix-lock/). Use a complete matching host distribution. |
| Framework APIs and application lifecycle | Adopt the relevant [Standard](/docs/standard/) and [Domain](/docs/domains/) interfaces where they fit. Select an application layer for features outside Vix 3. |
| CLI flags and automation | Check the Vix 3 [command index](/docs/toolchain/commands/); familiar command names do not imply identical options or results. |

The native [build system](/docs/toolchain/build-system/) uses `vix.toml` as the project authority. A former `vix.app` or `CMakeLists.txt` cannot be renamed into a valid native manifest. Rebuild targets and dependency declarations deliberately.

## Migrate in stages

1. Back up the project and record the Vix 2 version, SDK profiles, packages, build files and working CI commands. Decide whether the old environment must remain available.
2. [Install Vix 3](/docs/installation/) in a separate versioned directory. Keep it off the old `PATH` until you are ready to select it. [Verify](/docs/installation/verification/) its distribution.
3. Create a small [native project](/learn/first-project/) to learn the Vix 3 layout. Recreate your targets in [`vix.toml`](/docs/toolchain/manifests/vix-toml/) and move reusable C++ sources into them.
4. Review dependencies one by one. Use [`vix add`](/docs/toolchain/commands/add/) for a package that actually exists, [`vix install`](/docs/toolchain/commands/install/) to materialize locked selections and [`vix update`](/docs/toolchain/commands/update/) when you intentionally change them. Inspect [`vix.lock`](/docs/toolchain/manifests/vix-lock/) and package exports; an old module is not automatically a Vix 3 package.
5. Replace Vix-specific source interfaces according to the relevant Standard, Domain or package documentation. Test ownership, errors and platform behavior. For web application code, consider Rix below; no automatic API translation exists.
6. Update editor settings, compiler and SDK paths, CI jobs and deployment scripts. Use the Vix 3 references for [`vix new`](/docs/toolchain/commands/new/), [`vix init`](/docs/toolchain/commands/init/), [`vix build`](/docs/toolchain/commands/build/), [`vix run`](/docs/toolchain/commands/run/), [`vix dev`](/docs/toolchain/commands/dev/) and [`vix test`](/docs/toolchain/commands/test/) as needed. Build, run and compare the application's real behavior on its intended hosts.

## Web applications and Rix

[Rix](https://www.rixcpp.org/) is Softadastra's native C++ web framework. Its [source](https://github.com/rixcpp/rix) provides routes, requests, responses and middleware on top of Vix foundations. Rix depends on Vix; Vix does not depend on Rix. Vix remains general purpose, while Rix owns the web application layer and related libraries.

Rix is a possible destination for Vix 2 web applications because it offers a familiar application shape. It is a separate project with its own API, architecture and roadmap, not a copy of Vix 2 or a direct compatibility layer. Its design pursues four goals: performance, efficient use of hardware resources, predictable behavior and simple development. The published [Rix Framework 0.1.0 documentation](https://www.rixcpp.org/docs/) covers its established application interface; check each package and interface before relying on newer or experimental features. Rework routes, handlers, middleware and lifecycle code explicitly.

## Replace an old installation only after the migration decision

If you choose a complete replacement, first save projects and local data, identify dependencies, and verify that the old environment is no longer required. The signed Vix 2.9.0 CLI provides `vix uninstall --sdk-list` to inspect separate SDK profiles. Use `vix uninstall --sdk-all` only for profiles you no longer need. Preview CLI removal with `vix uninstall --dry-run`, then run `vix uninstall` if its plan matches your decision. Profile removal and CLI removal are separate.

`vix uninstall --purge` deletes local Vix data under `~/.vix`; it is not part of a normal migration. Other Vix 2 versions and installation methods may differ, so follow the instructions for the installation you actually have. Vix 3 does not provide `vix uninstall`. If you keep both generations in separate directories, select the intended executable explicitly and check `type -a vix` and `vix --version` on Unix-like shells. On Windows, use `Get-Command vix -All` and `vix --version` in PowerShell.

After selecting Vix 3, complete the [first program](/learn/first-program/) and [first project](/learn/first-project/) before migrating a larger application.
