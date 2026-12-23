# Référence API de Process

L’API publique Process de Vix 3.0.2 comprend 12 types valeur ou handle, une fonction, une énumération à deux valeurs et 20 identités d’erreur. L’en-tête général `<vix/process/ProcessDomain.hpp>` inclut les déclarations publiques sans ajouter une autre identité d’API.

[`ProcessSpec`](/docs/reference/process/types/processspec/) décrit un lancement ; [`spawn()`](/docs/reference/process/functions/spawn/) tente la création ; [`Process`](/docs/reference/process/types/process/) possède l’observation de l’enfant obtenu et les tubes non transférés. [`ExitStatus`](/docs/reference/process/types/exitstatus/) n’est disponible qu’après une observation réussie de la terminaison. L’échec du lancement est distinct de la sortie d’un enfant en échec.

- [Types publics](/docs/reference/process/types/)
- [Fonctions](/docs/reference/process/functions/)
- [Énumérations](/docs/reference/process/enums/)
- [Identités d’erreur](/docs/reference/process/errors/)

## Code source

- [ProcessDomain.hpp : en-tête général et présentation du domaine](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/ProcessDomain.hpp)
- [Fournisseur POSIX : Linux, macOS et Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Fournisseur Windows : handles de processus et configuration des flux](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)
- [Fournisseur WASI : lancement non pris en charge](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWasiUnsupported.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Concepts Process](/docs/domains/process/api-reference/)
- [Résultats et erreurs](/docs/standard/results-errors/)
