# Fonctions Network

La fonction libre publique `run<T>()` permet d’exécuter de manière synchrone une opération Network. Les autres opérations sur les adresses, fournisseurs, connexions et sockets d’écoute sont exposées par les membres de leurs types publics respectifs.

- [`run<T>()`](/docs/reference/network/functions/run/) : exécution synchrone d’une opération asynchrone.

## Code source

- [Provider.hpp: déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Provider.hpp)
- [Provider.hpp : implémentation de `run<T>()`](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Provider.hpp#L1022)
- [Engine.cpp : progression et admission du fournisseur](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp)

## Documentation associée

- [Concepts de Network](/docs/domains/network/providers-and-progress/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
