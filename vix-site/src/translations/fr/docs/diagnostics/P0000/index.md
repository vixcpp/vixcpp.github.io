# P0000 : diagnostic des paquets

`package.unrecognized` est une identité de diagnostic des paquets. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

Le traitement des dépendances ou des paquets a échoué sans identité plus précise prise en charge. Les notes peuvent indiquer une version indisponible, un conflit de contraintes, une entrée de verrou révoquée ou un échec de vérification du contenu. Conservez ces distinctions au lieu de traiter chaque `P0000` comme « package not found ».

## Éléments requis

Problème de paquet sans critère plus précis pris en charge. Source d'éléments prise en charge : résolveur de paquets Vix.cpp. Gravités autorisées : error|warning|note.

## Cause fréquente

Les exemples comprennent les verrous invalides ou périmés, les échecs d'acquisition ou de matérialisation du contenu, un contenu en cache corrompu et les problèmes de modification des dépendances. `lock_missing` et `offline_content_missing` possèdent les codes P1001/P1002 ; les autres codes structurés restent disponibles sans inventer de codes d'affichage plus précis.

## Exemple

Si une opération de paquet signale que le verrou existant est périmé, le catalogue actuel utilise `P0000`, sauf si une identité plus précise s'applique. Lisez la note sur l'état du verrou avant de décider de mettre à jour le graphe. Cette identité ne signifie pas que le contenu du paquet est indisponible.

## Vérifications

Il n’existe pas de correction universelle. Traitez le problème observé après avoir examiné les éléments qui l’étayent. Ne modifiez pas la source ou la configuration sur la seule base de ce code de repli.

## Limites de cette classification

Ce code ne s’applique que lorsque l’adaptateur existant établit sa catégorie et son identité. D’autres voies peuvent conserver un code de repli de catégorie et le problème structuré d’origine. Aucun emplacement dans la source, indicateur de position, explication ou modification corrective n’est inventé si les éléments disponibles sont insuffisants. Voir la [politique de présentation et des éléments probants](/docs/diagnostics/presentation/).

Le catalogue précise aussi que ce code n'identifie aucun paquet particulier. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L39)
- [`src/project/native/PackagePublication.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/PackagePublication.cpp#L590)
- [`src/project/native/NativePackageInstallCommand.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativePackageInstallCommand.cpp#L94)
- [`src/plugins/Managed.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/plugins/Managed.cpp#L65)
- [`src/diagnostics/IssueAdapters.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/IssueAdapters.cpp#L59)

<a id="related-diagnostics"></a>

## Documentation associée

- [P1001](/docs/diagnostics/P1001/)
- [P1002](/docs/diagnostics/P1002/)
