# G1001 : configuration invalide du routage du Registre

`registry.invalid_directory` est une identité de diagnostic du Registre. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

Le répertoire de routage du Registre logique est invalide ; Vix ne peut donc y choisir une autorité de métadonnées digne de confiance. Corrigez l'identité du Registre et la configuration des emplacements au lieu de traiter ce problème comme un échec de version de paquet ou du transport Git.

## Éléments requis

Répertoire de routage du Registre invalide. Source d'éléments prise en charge : configuration du Registre Vix.cpp. Gravité autorisée : error.

## Cause fréquente

Configuration de routage du Registre invalide ou ambiguë.

## Exemple

Si un Registre configuré ne possède ni identité utilisable ni emplacement de métadonnées, Vix ne peut pas construire son répertoire de routage. Corrigez la configuration publique de [`registries.toml`](/docs/toolchain/manifests/registries-toml/) et réessayez. Aucun changement du Registre actif n'est nécessaire pour diagnostiquer cette erreur de configuration locale.

## Vérifications

Fournissez un identifiant de Registre valide et unique ainsi que des emplacements de métadonnées non vides et pris en charge ; supprimez les emplacements en double. Distinguez les miroirs de contenu de l'autorité des métadonnées.

## Limites de cette classification

Ce code ne s’applique que lorsque l’adaptateur existant établit sa catégorie et son identité. D’autres voies peuvent conserver un code de repli de catégorie et le problème structuré d’origine. Aucun emplacement dans la source, indicateur de position, explication ou modification corrective n’est inventé si les éléments disponibles sont insuffisants. Voir la [politique de présentation et des éléments probants](/docs/diagnostics/presentation/).

Le catalogue précise aussi que ce code n'implique pas un échec Git. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L63)
- [`src/diagnostics/IssueAdapters.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/IssueAdapters.cpp#L145)

<a id="related-diagnostics"></a>

## Documentation associée

- [G0000](/docs/diagnostics/G0000/)
