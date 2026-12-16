# Separating host tools from target SDKs

Cross-compilation has two machines in its model. The **host** runs the Vix executable and compiler. The **target** is where the resulting program is intended to run. A host distribution and a target SDK therefore solve different problems, even when they arrive in one archive.

A host archive must contain the executable and resources needed on that host. A target SDK supplies headers, libraries and metadata for a selected target. It does not provide a host CLI or necessarily include the target compiler. Successful cross-compilation proves that a particular toolchain produced an artifact; it does not prove that artifact executed correctly on a device.

## Artifact identity and verification

A release artifact is identified by more than its version label. Platform, architecture, component, archive digest and signed release metadata matter. A client can compare downloaded bytes with a published digest and verify a signature when it already trusts the signing key. This establishes a relationship between the bytes and that release metadata. It does not certify runtime behavior on every machine with the same architecture.

The [3.0.0 release report](/engineering/reports/vix-3-0-0-qualification/) illustrates why publication sequence matters: the corrected distribution replaced an earlier, narrower publication under the same version. A version string alone could not distinguish the two sets of artifacts. The current [Downloads](/downloads/) catalog and [verification guide](/docs/installation/verification/) provide the active artifact list and installation procedure.

Release qualification should also keep host extraction, relocation, target cross-build and target execution as separate evidence. A checked host archive may still meet a missing runtime dependency on another machine. A target SDK that compiles a program may still lack device-level validation. The [release qualification workflow](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/.github/workflows/release-qualification.yml) shows the automated gates at this source revision.
