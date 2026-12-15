# Android — Native C++ components with the NDK

The admitted Android target allows Vix C++ components to be built for use inside Android applications. Its scope is deliberately narrower than an Android app development framework: Vix does not provide an Android user-interface toolkit, construct a complete APK or manage the Java/Kotlin application lifecycle. Instead it contributes C++20 Standard and applicable system Domain facilities that can be linked through an NDK-based native build. The consuming application still owns permissions, packaging, app initialization, lifecycle integration and distribution.

## Supported target assumptions

The documented native integration is based on Android API level **21 or newer** with the `arm64-v8a` and `x86_64` ABIs. These are platform targeting constraints, not evidence that every operation has been exercised on a physical device. An Android emulator may satisfy an ABI/runtime scenario without reproducing hardware behavior, vendor OS restrictions or background execution policy. Keep NDK version, API level, ABI, compiler and test environment in the build record whenever diagnosing differences between a desktop build and an Android integration.

## Files, networking and concurrency

Android provides native filesystem, socket and threading facilities, subject to application sandboxing and permissions. A successful `Path::from_utf8()` proves that a path value passed its validation contract, not that the app can read an arbitrary shared storage location. A TCP client depends on the app's manifest/network permissions and the device's actual routing; a listener may also be affected by interface and lifecycle restrictions. Concurrency resources must be released with regard to the app's shutdown and background policy; a native worker that ignores cancellation does not become safe merely because Android is stopping the owning component.

## Integrating with a host app

Build the relevant C++ targets with a supported Android NDK toolchain and link them into the native component that the application loads. Export a deliberate native boundary to Kotlin/Java or another host layer rather than leaking C++ exception, ownership or callback assumptions through JNI accidentally. If a callback crosses language boundaries, establish which side retains objects, how threads are attached and detached, and how shutdown is sequenced. Keep package creation and manifest changes inside the Android application's own build workflow rather than teaching a fictitious `vix package apk` command.

## Qualification

Distinguish a successful **cross-compilation**, a passing emulator test and a passing physical-device runtime test. None implies all the others, and the admitted repository materials do not justify claiming a blanket pass on every Android device. Test available files, TCP access, cancellation response and resource shutdown in the app's actual permission and lifecycle context. For the portable concepts used by those operations read [Core](/docs/portability/core), [Network](/docs/domains/network) and [Concurrency](/docs/domains/concurrency).
