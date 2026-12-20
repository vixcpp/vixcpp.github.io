# P1001 : fichier de verrouillage des paquets absent

`package.lock_missing` est une identité de diagnostic des paquets. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

Une opération sur des paquets verrouillés exige `vix.lock`, mais aucun verrou utilisable n'a été trouvé. Cela ne dit rien de la disponibilité des octets du paquet, à distance ou localement ; établissez d'abord le projet voulu et le flux qui génère le verrou.

## Éléments requis

Une opération sur des paquets verrouillés exige un verrou absent. Source d'éléments prise en charge : résolveur de paquets Vix.cpp. Gravité autorisée : error.

## Cause fréquente

L'installation exige un verrou de paquets indisponible.

## Exemple

Un projet natif peut déclarer un paquet dans `[[packages]]` sans posséder `vix.lock`. Dans cet état, `vix install --offline` ne peut pas matérialiser un graphe verrouillé et produit `P1001`. Le CLI vérifie l'état du verrou avant tout accès au Registre. Utilisez le flux de résolution des dépendances pris en charge pour créer un verrou à jour ; un verrou fictif écrit à la main ne le remplace pas.

## Vérifications

Restaurez ou régénérez le verrou avec le flux de dépendances pris en charge. N'inventez pas à la main les empreintes ou les versions des paquets résolus.

## Limites de cette classification

Ce code ne s’applique que lorsque l’adaptateur existant établit sa catégorie et son identité. D’autres voies peuvent conserver un code de repli de catégorie et le problème structuré d’origine. Aucun emplacement dans la source, indicateur de position, explication ou modification corrective n’est inventé si les éléments disponibles sont insuffisants. Voir la [politique de présentation et des éléments probants](/docs/diagnostics/presentation/).

Le catalogue précise aussi que ce code ne prouve pas l'indisponibilité du contenu. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L61)
- [`src/diagnostics/IssueAdapters.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/IssueAdapters.cpp#L115)

<a id="related-diagnostics"></a>

## Documentation associée

- [P0000](/docs/diagnostics/P0000/)
- [P1002](/docs/diagnostics/P1002/)
