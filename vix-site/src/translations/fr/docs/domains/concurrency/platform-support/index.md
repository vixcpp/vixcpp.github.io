## Plateformes prises en charge et limites {#platform-support}

Vix 3.0.2 fournit des travailleurs natifs Concurrency sous Linux, macOS, Windows et Android ARM64 ou x86-64 à partir du niveau d’API 21. Sous WASI Preview 2, la création de ressource retourne [`execution_unavailable`](/docs/reference/concurrency/errors/execution_unavailable/) ; le fournisseur n’émule pas les travailleurs. La configuration de compilation peut refuser d’autres cibles. La présence d’un fournisseur et une compilation réussie n’établissent pas un comportement identique sur toutes les cibles. Les programmes complets de cette section ont été exécutés sous Linux x86-64 avec `vix 3.0.2` ; les autres cibles citées n’ont pas été testées à l’exécution pour cette mise à jour.

Le domaine requiert C++20, Vix Standard, la prise en charge des threads natifs sur la plateforme choisie et la bibliothèque Concurrency installée. Les compilations sans exceptions conservent l’API de résultat, mais les fonctions soumises ne doivent pas lancer d’exception. Le code source contient un test de compilation sans exceptions ; le comportement à l’exécution des échecs de création de threads natifs avec une bibliothèque standard sans exceptions n’est pas qualifié. Une ressource comporte un observateur d’échéances en plus du nombre configuré de travailleurs. Aucune garantie de planification en temps réel strict, de latence bornée, d’affectation déterministe des travailleurs ou d’équité n’est fournie. Le code utilisateur n’est pas isolé automatiquement et les courses de données ne sont pas empêchées. Une fonction soumise peut allouer de la mémoire ou bloquer sans limite imposée par la ressource.

Pour un service de longue durée, choisissez une politique d’admission finie, conservez un propriétaire externe de la ressource, concevez des fonctions qui retournent après une demande d’annulation, gardez les entrées empruntées jusqu’à la publication de l’achèvement et les captures des notifications jusqu’à la fin de leurs rappels. Traitez séparément les erreurs de création, de soumission, d’achèvement du travail, de notification et d’arrêt. Vérifiez chaque plateforme de déploiement avec le compilateur, la bibliothèque standard, la configuration des assainisseurs et la charge de travail retenus.

Concurrency est indépendant des opérations synchrones du domaine Files. Network, Process, TLS et HTTP exposent leurs propres contrats d’opérations ou de ressources ; l’emploi commun de `Completion`, de jetons d’annulation ou d’échéances de Standard ne place pas leurs opérations dans le groupe de travailleurs de cette ressource.

### Matrice des cibles {#platform-support--target-matrix}

La [sélection des fournisseurs dans la construction publiée](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/CMakeLists.txt) établit l'implémentation choisie. La présence d'un en-tête ou d'un fournisseur dans le code ne qualifie pas l'exécution pour un compilateur, une architecture ou un hôte particulier.

| Cible | Fournisseur sélectionné par la construction | Exécution vérifiée pour cette documentation |
| --- | --- | --- |
| Linux x86-64 | Travailleurs natifs et observateur des échéances | Oui, avec le SDK hôte Vix 3.0.2 et les tests source ciblés. |
| Linux ARM64 | Fournisseur natif | Non. |
| macOS Intel et Apple Silicon | Fournisseur natif | Non. |
| Windows x86-64 | Fournisseur natif | Non. |
| Android ARM64 et x86-64, API 21+ | Fournisseur natif ; les autres ABI et niveaux d'API plus anciens sont refusés par cette construction | Non. |
| WASI Preview 2 (`wasm32-wasip2`) | Fournisseur sans exécution ; `create()` retourne `execution_unavailable` | Aucun test à l'exécution pour cette mise à jour. |

La bibliothèque C++20, les threads, la Toolchain et le SDK installé doivent aussi être disponibles pour la cible. Le thread privé d'observation existe dans les fournisseurs natifs même si aucun travail n'a d'échéance. Sous WASI, aucun repli coopératif, travailleur ou observateur n'est créé.

<a id="platform-support--source-code"></a><a id="platform-support--related-documentation"></a>
