# B0000 : diagnostic de construction

`build.unrecognized` est une identité de diagnostic de construction. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

Une opération de construction a échoué, mais les éléments disponibles ne satisfont aucun critère plus précis. Lisez la sortie du moteur jointe et les notes imbriquées avant de modifier la source ou la configuration du projet ; ce code seul ne distingue ni la planification, ni l'orchestration de la compilation, ni l'échec d'un système de construction externe.

## Éléments requis

Échec de construction sans critère plus précis pris en charge. Sources d'éléments prises en charge : Vix.cpp|CMake|Ninja. Gravités autorisées : error|warning|note.

## Cause fréquente

Les exemples comprennent une cible Ninja inconnue, une incompatibilité de cache CMake, l'absence d'un outil de construction, l'échec d'un test de configuration du compilateur, un standard C++ non pris en charge, un échec de résolution ou de configuration des dépendances et des erreurs non reconnues du moteur de construction. Tous ne signifient pas l'échec de la compilation des sources.

Une construction native peut aussi utiliser ce code extérieur lorsque la préparation d'un paquet refuse une publication du Registre verrouillée après authentification de sa révocation. La note associée précise l'échec du cycle de vie du paquet. Un objet en cache et un verrou inchangé ne prévalent pas sur une révocation connue ; consultez le [cycle de vie du Registre](/docs/toolchain/registry/) et résolvez une version de remplacement admissible.

## Vérifications

Il n’existe pas de correction universelle. Traitez le problème observé après avoir examiné les éléments qui l’étayent. Ne modifiez pas la source ou la configuration sur la seule base de ce code de repli.

## Limites de cette classification

Ce code ne s’applique que lorsque l’adaptateur existant établit sa catégorie et son identité. D’autres voies peuvent conserver un code de repli de catégorie et le problème structuré d’origine. Aucun emplacement dans la source, indicateur de position, explication ou modification corrective n’est inventé si les éléments disponibles sont insuffisants. Voir la [politique de présentation et des éléments probants](/docs/diagnostics/presentation/).

Le catalogue précise aussi que ce code peut envelopper un échec imbriqué plus précis. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

## Exemple

Avec un en-tête de table `[project` non terminé dans un `vix.toml` isolé, le CLI `vix 3.0.0-dev.127227c` installé sous Linux x86-64 a renvoyé 2 et affiché :

```text
error[B0000]: Native build failed
  = note: Error while parsing table header: expected ']', saw '\n'
```

`vix install --offline` sur le même fichier a plutôt produit [M1001](/docs/diagnostics/M1001/). Cela illustre l'importance de la note conservée : le code extérieur de construction n'identifie à lui seul ni un compilateur ni un échec du code source.

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog.hpp, line 36](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L36) déclare l’identité de repli.
- [`src/ErrorHandler.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/ErrorHandler.cpp#L596)
- [`src/build/BuildStyle.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/build/BuildStyle.cpp#L499)
- [`src/diagnostics/IssueAdapters.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/IssueAdapters.cpp#L19)
- [`src/errors/build/CMakeBuildErrors.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/errors/build/CMakeBuildErrors.cpp#L1650)

<a id="related-diagnostics"></a>

## Documentation associée

- [B1001](/docs/diagnostics/B1001/)
