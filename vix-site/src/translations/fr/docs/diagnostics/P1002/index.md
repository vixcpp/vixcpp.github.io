# P1002 : contenu d'un paquet indisponible hors ligne

`package.offline_content_missing` est une identité de diagnostic des paquets. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

Le verrou désigne un contenu de paquet absent du magasin local de contenu vérifié pour une utilisation hors ligne. Cela ne rend pas le verrou invalide. Une acquisition en ligne peut fournir le contenu si la source reste disponible et que la politique authentifiée du cycle de vie l'autorise.

## Éléments requis

Contenu verrouillé indisponible hors ligne. Source d'éléments prise en charge : magasin de contenu Vix.cpp. Gravité autorisée : error.

## Cause fréquente

Le contenu immuable du paquet requis est absent du magasin local pendant l'utilisation hors ligne.

## Exemple

Pour un projet doté d'un `vix.lock` valide et à jour, une installation hors ligne peut produire `P1002` si le contenu exact du paquet verrouillé manque dans le magasin local vérifié. Le verrou identifie toujours le contenu voulu. Acquérez-le par un flux connecté et autorisé, puis répétez l'installation hors ligne. Le code ne dit pas qu'une autre version doit être sélectionnée.

## Vérifications

Fournissez le contenu de paquet vérifié par un flux connecté et autorisé, puis réessayez hors ligne. Ne contournez pas les contrôles d'intégrité.

## Limites de cette classification

Ce code ne s’applique que lorsque l’adaptateur existant établit sa catégorie et son identité. D’autres voies peuvent conserver un code de repli de catégorie et le problème structuré d’origine. Aucun emplacement dans la source, indicateur de position, explication ou modification corrective n’est inventé si les éléments disponibles sont insuffisants. Voir la [politique de présentation et des éléments probants](/docs/diagnostics/presentation/).

Le catalogue précise aussi que ce code ne prouve pas l'invalidité du verrou. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L62)
- [`src/diagnostics/IssueAdapters.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/IssueAdapters.cpp#L117)

<a id="related-diagnostics"></a>

## Documentation associée

- [P0000](/docs/diagnostics/P0000/)
- [P1001](/docs/diagnostics/P1001/)
