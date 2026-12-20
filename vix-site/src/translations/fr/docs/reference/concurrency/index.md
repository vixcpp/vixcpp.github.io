# Référence API de Concurrency

Toutes les déclarations publiques examinées dans `<vix/concurrency/ExecutionResource.hpp>` sont indexées ici. `<vix/concurrency.hpp>` inclut cet en-tête sans ajouter d’identité publique. L’espace de noms d’implémentation `detail` ne fait pas partie de l’API applicative.

- [Types publics et membres](/docs/reference/concurrency/types/)
- [Identités d’erreur](/docs/reference/concurrency/errors/)

La révision source est `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`. Le CLI installé pour les exemples indique `vix 3.0.0-dev.127227c` ; un SDK installé peut différer du code source examiné.

## Code source

- [concurrency.hpp : en-tête pratique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency.hpp)
- [ExecutionResource.hpp : déclaration publique et comportement en ligne](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp : cycle de vie natif et synchronisation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Documentation associée

- [Concepts de Concurrency](/docs/domains/concurrency/)
- [Modèle d’exécution](/docs/domains/concurrency/execution-model/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
