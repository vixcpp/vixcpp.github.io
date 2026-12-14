# `vix upgrade`

`vix upgrade` updates a managed current Vix.cpp installation through its distribution policy. It checks official signed release metadata and verifies the selected artifact before changing the managed installation. It does not silently take ownership of a copy installed by an operating-system package manager or one extracted into an arbitrary directory.

The available upgrade path depends on the host platform and how Vix.cpp was installed. Where a managed path is unavailable, download and verify a newer archive from [Downloads](/downloads/) and install it side by side. Keep the previous version until the new CLI and SDK have been checked together. A source or trust failure must not be treated as a successful upgrade.
