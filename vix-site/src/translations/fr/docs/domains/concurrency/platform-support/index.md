# Plateformes prises en charge et limites

Le code source sélectionne des travailleurs natifs sous Linux, macOS, Windows et Android ARM64 ou x86-64 à partir du niveau d’API 21. Pour WASI Preview 2, la compilation produit un composant de remplacement dont la création de ressource retourne [`execution_unavailable`](/docs/reference/concurrency/errors/execution_unavailable/) ; il n’émule pas les travailleurs. La configuration de compilation peut refuser d’autres cibles. Cette disponibilité du code source ne signifie pas que toutes les cibles citées ont reçu la même validation à l’exécution. Les exemples complets de ce site ont été exécutés sous Linux x86-64 avec `vix 3.0.0-dev.127227c` ; la révision du code source examinée est `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`. Le comportement sous Windows, macOS, Android et WASI a été examiné dans le code source, sans être qualifié par ces exécutions locales.

Le domaine requiert C++20, Vix Standard, la prise en charge des threads natifs sur la plateforme choisie et la bibliothèque Concurrency installée. Les compilations sans exceptions conservent l’API de résultat, mais les fonctions soumises ne doivent pas lancer d’exception. Le code source contient un test de compilation sans exceptions ; le comportement à l’exécution des échecs de création de threads natifs avec une bibliothèque standard sans exceptions n’est pas qualifié. Une ressource comporte un observateur d’échéances en plus du nombre configuré de travailleurs. Aucune garantie de planification en temps réel strict, de latence bornée, d’affectation déterministe des travailleurs ou d’équité n’est fournie. Le code utilisateur n’est pas isolé automatiquement et les courses de données ne sont pas empêchées. Une fonction soumise peut allouer de la mémoire ou bloquer sans limite imposée par la ressource.

Pour un service de longue durée, choisissez une politique d’admission finie, conservez un propriétaire externe de la ressource, concevez des fonctions qui retournent après une demande d’annulation, gardez les entrées empruntées jusqu’à la publication de l’achèvement et les captures des notifications jusqu’à la fin de leurs rappels. Traitez séparément les erreurs de création, de soumission, d’achèvement du travail, de notification et d’arrêt. Vérifiez chaque plateforme de déploiement avec le compilateur, la bibliothèque standard, la configuration des assainisseurs et la charge de travail retenus.

Concurrency est indépendant des opérations synchrones du domaine Files. Network, Process, TLS et HTTP exposent leurs propres contrats d’opérations ou de ressources ; l’emploi commun de `Completion`, de jetons d’annulation ou d’échéances de Standard ne place pas leurs opérations dans le groupe de travailleurs de cette ressource.

## Code source

- [ExecutionResource.hpp : déclarations publiques et mécanisme de soumission en ligne](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp : implémentation des travailleurs, échéances, notifications et de l’arrêt](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

- [ExecutionResourceWasi.cpp : fournisseur WASI non pris en charge](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResourceWasi.cpp)
- [CMakeLists.txt : sélection du fournisseur natif](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/CMakeLists.txt)

## Documentation associée

- [Présentation de Concurrency](/docs/domains/concurrency/)
- [Référence API de Concurrency](/docs/reference/concurrency/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
- [Temps et échéances dans Standard](/docs/standard/time/)
- [Modèle d’exécution](/docs/domains/concurrency/execution-model/)
