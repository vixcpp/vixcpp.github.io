# Chaîne d’outils

La chaîne d’outils Vix.cpp crée, construit, exécute, teste et gère les projets C++. Un fichier source autonome peut être exécuté directement. Un projet natif utilise `vix.toml` pour déclarer ses cibles et leurs relations. La CLI installée sélectionne le SDK correspondant, tandis que l’application reste responsable de ses paquets déclarés et de ses dépendances à l’exécution.

Sur les hôtes Linux x86-64 qualifiés, les projets natifs ordinaires utilisent le moteur Vix sans nécessiter CMake ni Ninja. Les autres hôtes publiés utilisent actuellement, pour les manifestes natifs, un moteur de compatibilité CMake généré ; ils nécessitent CMake et Ninja en plus d’un compilateur approprié. Les projets qui requièrent explicitement des cibles CMake-config externes empruntent une voie de compatibilité ; les projets CMake externes restent pris en charge par un adaptateur. Cette distinction concerne les capacités du moteur de construction, pas le gestionnaire de paquets.

Consultez les [commandes](/docs/toolchain/commands/), les [manifestes](/docs/toolchain/manifests/) et les [dépendances](/docs/toolchain/dependencies/) pour les principaux flux de travail. Les [diagnostics](/docs/diagnostics/) expliquent comment la CLI signale les échecs étayés par des éléments observables.

## Code source

- [Vix 3.0.1 Dispatch.cpp](https://github.com/vixcpp/cli/blob/484e4c92819ad6144dfcc9de8dbafb5b0845359a/src/commands/Dispatch.cpp) enregistre les commandes intégrées et le comportement commun des invocations.
- [Vix 3.0.1 ProjectDiscovery.cpp](https://github.com/vixcpp/cli/blob/484e4c92819ad6144dfcc9de8dbafb5b0845359a/src/project/ProjectDiscovery.cpp) sélectionne l’autorité du projet pour une invocation.

## Documentation associée

- [Index des commandes](/docs/toolchain/commands/)
- [Système de construction natif](/docs/toolchain/build-system/)
- [Index des manifestes](/docs/toolchain/manifests/)
- [Plateformes prises en charge](/docs/platforms/)
