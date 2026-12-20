# Plateformes prises en charge et portabilité

La construction sélectionne des moteurs source pour Linux, Android ARM64/x86-64 à partir du niveau d’API 21, macOS, Windows et `wasm32-wasip2` avec le fournisseur wasi-libc fixé. La configuration rejette WebAssembly dans le navigateur, WASI Preview 1 et le TCP brut d’Emscripten. La sélection du code source ne signifie pas qu’une construction ou une validation à l’exécution a abouti. Les programmes complets documentés ont été exécutés uniquement sur Linux x86-64.

| Code source de la plateforme | Mécanisme natif | État de validation et limites |
| --- | --- | --- |
| Linux | `epoll`, `eventfd`, sockets POSIX | Construction et exécution en boucle locale établies sur Linux x86-64. Les autres architectures et variantes de libc restent non vérifiées. |
| Android | Réacteur de la famille Linux et sockets Bionic | CMake restreint l’ABI et le niveau d’API. Le comportement à l’exécution reste non vérifié. |
| macOS | `kqueue` et sockets POSIX | Moteur source présent ; comportement à l’exécution non vérifié. |
| Windows | Sockets Winsock et `WSAPoll` | Moteur source présent ; comportement à l’exécution non vérifié. |
| WASI Preview 2 | Adaptateur de socket et d’interrogation coopératif de wasi-libc | Intégration source présente ; comportement à l’exécution non vérifié. Le fournisseur d’arrière-plan et `run()` bloquant ne sont pas pris en charge. |

La disponibilité du type IPv6 ne garantit ni une interface IPv6 active sur l’hôte ni un pair accessible. Les identifiants de portée sont numériques. La classification des erreurs, les limites des sockets, l’ordonnancement de la disponibilité et la fermeture peuvent varier selon le système d’exploitation. Ne généralisez pas les délais ou les messages d’échec observés en boucle locale sur Linux à une autre plateforme. La forme publique de `Result` et `Completion` est commune, mais les conditions natives propres à la plateforme peuvent déterminer l’identité et le contexte d’une erreur.

## Code source

- [Déclarations publiques du fournisseur et des opérations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Provider.hpp): lancement, progression et exécution synchrone.
- [Déclarations des connexions TCP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/TcpConnection.hpp): transfert des flux et fermeture.
- [Implémentation de Network](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp): comportement des connexions, sockets d’écoute et opérations.
- [Implémentation du moteur](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp): disponibilité, échéances, continuations et arrêt.
- [Réacteur Linux](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/LinuxReactor.cpp) et [sockets POSIX](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/PosixSocket.cpp) : gestion de la disponibilité et opérations sur les sockets de la famille Linux.
- [Réacteur macOS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/MacReactor.cpp): `kqueue` backend.
- [Réacteur Windows](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/WindowsReactor.cpp) and [Windows sockets](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/WindowsSocket.cpp): Winsock backend.
- [Réacteur WASI](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/WasiReactor.cpp) : adaptateur coopératif de sources Preview 2.

## Documentation associée

- [Présentation de Network](/docs/domains/network/)
- [Référence API de Network](/docs/reference/network/)
- [Standard de Vix](/docs/standard/)
- [Domaine Concurrency](/docs/domains/concurrency/)
- [Plateformes prises en charge](/docs/domains/network/platform-support/)
- [Diagnostics](/docs/diagnostics/)
