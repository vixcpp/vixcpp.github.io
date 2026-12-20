# T0000 : diagnostic de la chaîne d'outils

`toolchain.unrecognized` est une identité de diagnostic de la chaîne d'outils. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

Une opération de la chaîne d'outils a échoué sans éléments suffisants pour attribuer une identité plus précise. Le message conservé peut concerner la découverte du SDK, l'état de la distribution ou une opération gérée non prise en charge ; il ne signifie pas nécessairement que le compilateur C++ est absent.

## Éléments requis

Problème de chaîne d'outils sans critère plus précis pris en charge. Source d'éléments prise en charge : découverte des outils par Vix.cpp. Gravités autorisées : error|warning|note.

## Cause fréquente

Utilisez le message d'origine, le code du problème de domaine conservé et les éléments du moteur pour déterminer la cause ; le code seul ne l'identifie pas.

## Exemple

Si la découverte du SDK échoue pendant une opération de la chaîne d'outils sans identité plus précise, le CLI peut produire `T0000` avec le message propre à cette découverte. Examinez ce message et la distribution sélectionnée avant de supposer que le compilateur C++ manque. Un échec générique de la chaîne d'outils n'a pas de correction universelle identifiable.

## Vérifications

Il n’existe pas de correction universelle. Traitez le problème observé après avoir examiné les éléments qui l’étayent. Ne modifiez pas la source ou la configuration sur la seule base de ce code de repli.

## Limites de cette classification

Ce code ne s’applique que lorsque l’adaptateur existant établit sa catégorie et son identité. D’autres voies peuvent conserver un code de repli de catégorie et le problème structuré d’origine. Aucun emplacement dans la source, indicateur de position, explication ou modification corrective n’est inventé si les éléments disponibles sont insuffisants. Voir la [politique de présentation et des éléments probants](/docs/diagnostics/presentation/).

Le catalogue précise aussi que ce code n'identifie pas un exécutable manquant. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L41)

<a id="related-diagnostics"></a>

## Documentation associée

- [T1001](/docs/diagnostics/T1001/)
