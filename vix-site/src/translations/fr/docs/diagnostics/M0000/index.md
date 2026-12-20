# M0000 : diagnostic de manifeste

`manifest.unrecognized` est une identité de diagnostic de manifeste. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

Une opération sur un manifeste a échoué sans éléments suffisants pour attribuer une identité plus précise. Le message conservé de l'analyseur ou de la validation est nécessaire pour identifier le fichier, la table, le champ ou la règle sémantique concernés.

## Éléments requis

Problème de manifeste sans critère plus précis pris en charge. Source d'éléments prise en charge : analyseur Vix.cpp. Gravités autorisées : error|warning|note.

## Cause fréquente

Les exemples comprennent un format de manifeste non pris en charge, des champs absents ou inconnus, des types ou valeurs incorrects et des échecs d'E/S du manifeste. Conservez le `ParseErrorCode` exact et le chemin du champ ; ne présumez pas d'une erreur de syntaxe TOML.

## Exemple

Ce TOML est analysable, mais `unknown` n'est pas un champ `[project]` pris en charge :

```toml
format = 1

[project]
name = "demo"
unknown = true
```

Avec ce fichier nommé `vix.toml`, le CLI `vix 3.0.0-dev.127227c` installé sous Linux x86-64 a renvoyé 1 pour `vix install --offline` et affiché :

```console
error[M0000]: unknown field
  --> vix.toml:5:1
  = note: field: project.unknown
```

Le chemin du champ conservé identifie ce qu'il faut corriger. Il s'agit d'un refus sémantique du manifeste, pas d'une erreur de syntaxe TOML.

## Vérifications

Il n’existe pas de correction universelle. Traitez le problème observé après avoir examiné les éléments qui l’étayent. Ne modifiez pas la source ou la configuration sur la seule base de ce code de repli.

## Limites de cette classification

Ce code ne s’applique que lorsque l’adaptateur existant établit sa catégorie et son identité. D’autres voies peuvent conserver un code de repli de catégorie et le problème structuré d’origine. Aucun emplacement dans la source, indicateur de position, explication ou modification corrective n’est inventé si les éléments disponibles sont insuffisants. Voir la [politique de présentation et des éléments probants](/docs/diagnostics/presentation/).

Le catalogue précise aussi que ce code n'identifie pas le champ. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L37)
- [`src/project/native/NativePackageInstallCommand.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativePackageInstallCommand.cpp#L113)
- [`src/diagnostics/IssueAdapters.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/IssueAdapters.cpp#L93)

<a id="related-diagnostics"></a>

## Documentation associée

- [M1001](/docs/diagnostics/M1001/)
- [M1002](/docs/diagnostics/M1002/)
