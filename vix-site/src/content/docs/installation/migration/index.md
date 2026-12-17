# Migrating earlier Vix installations

Earlier Vix releases can leave a different CLI or SDK ahead of the current distribution on `PATH`. Identify the executable that your shell will use before installing a current Vix.cpp release:

```sh
type -a vix
vix --version
```

The signed Vix 2.9.0 CLI provides `vix uninstall`. If that is the installed executable, first inspect any separately installed SDK profiles with `vix uninstall --sdk-list`. Remove obsolete profiles with `vix uninstall --sdk-all` only if you no longer need them. Then inspect the CLI removal with `vix uninstall --dry-run` before running `vix uninstall`. The profile operation and CLI removal are separate.

The `--purge` option removes local Vix data under `~/.vix`; it is unnecessary for a normal upgrade. Do not use it unless you intend to delete that data. Other earlier versions and installation methods may have different removal procedures. Follow the procedure supplied with the installation you actually have.

The Vix 3.0.0 and 3.0.1 CLIs do not provide `vix uninstall`, so run the older command before replacing an installation that does provide it. If the older command is no longer available, remove its executable and SDK using their original installation method. An isolated versioned directory that is absent from `PATH` may remain as an archive. Check `type -a vix` again after installing the new distribution so an older executable cannot take precedence.

The [Downloads](/downloads/) page lists complete published host archives. The [installation guide](/docs/installation/) explains developer-controlled extraction. A separate installer bootstrap is neither required nor published as part of the current Vix 3.0.1 distribution.
