# G0000 : diagnostic d'acquisition

`registry.unrecognized` est une identité de diagnostic du Registre. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

L'acquisition ou le traitement du Registre a échoué sans éléments suffisants pour attribuer une identité d'acquisition plus précise. Les notes conservées peuvent distinguer le transport Git, le transport HTTPS, l'authentification, la vérification des métadonnées et l'état d'acquisition local ; ce code n'accuse pas Git à lui seul.

## Éléments requis

Problème d'acquisition ou de Registre sans critère plus précis pris en charge. Sources d'éléments prises en charge : acquisition Vix.cpp|Registre. Gravités autorisées : error|warning|note.

## Cause fréquente

Utilisez le message d'origine, le code du problème de domaine conservé et les éléments du moteur pour déterminer la cause ; le code seul ne l'identifie pas.

## Exemple

Si une opération d'acquisition ne peut pas charger sa configuration active d'exécution du Registre, le CLI actuel produit `G0000` avec un message explicatif. Le code seul n'établit pas si la cause est une adresse indisponible, des métadonnées refusées ou une configuration locale invalide. Lisez le message et les notes conservés avant de modifier la dépendance du paquet.

## Vérifications

Il n’existe pas de correction universelle. Traitez le problème observé après avoir examiné les éléments qui l’étayent. Ne modifiez pas la source ou la configuration sur la seule base de ce code de repli.

## Limites de cette classification

Ce code ne s’applique que lorsque l’adaptateur existant établit sa catégorie et son identité. D’autres voies peuvent conserver un code de repli de catégorie et le problème structuré d’origine. Aucun emplacement dans la source, indicateur de position, explication ou modification corrective n’est inventé si les éléments disponibles sont insuffisants. Voir la [politique de présentation et des éléments probants](/docs/diagnostics/presentation/).

Le catalogue précise aussi que ce code n'implique pas un échec Git. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L40)
- [`src/project/native/NativePackageInstallCommand.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativePackageInstallCommand.cpp#L169)

<a id="related-diagnostics"></a>

## Documentation associée

- [G1001](/docs/diagnostics/G1001/)
