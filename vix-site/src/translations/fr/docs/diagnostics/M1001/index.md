# M1001 : syntaxe TOML mal formée

`manifest.toml_syntax_error` est une identité de diagnostic de manifeste. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

L'analyseur TOML a refusé le fichier avant que ses déclarations puissent être interprétées comme un manifeste Vix valide. Corrigez d'abord la syntaxe à l'emplacement signalé ; le code n'implique aucune cible ni dépendance particulière voulue.

## Éléments requis

L'analyseur TOML signale une erreur de syntaxe. Source d'éléments prise en charge : analyseur Vix.cpp. Gravité autorisée : error.

## Cause fréquente

Une syntaxe TOML mal formée, comme une chaîne non terminée.

## Exemple

```text
format = 1
[project]
name = "unfinished
```

Avec ce fichier nommé `vix.toml`, le CLI `vix 3.0.0-dev.127227c` installé sous Linux x86-64 a renvoyé 1 pour `vix install --offline` et affiché :

```console
error[M1001]: Error while parsing string: unescaped control characters other than TAB (U+0009) are explicitly prohibited
  --> vix.toml:3:19
```

L'analyseur signale la chaîne mal formée avant une validation ultérieure du manifeste. Son libellé exact peut changer avec la révision de l'analyseur TOML fourni.

## Vérifications

Fermez la chaîne : `name = "example"`. Une correction de syntaxe n'implique pas que tous les champs du manifeste soient valides.

## Limites de cette classification

Ce code ne s’applique que lorsque l’adaptateur existant établit sa catégorie et son identité. D’autres voies peuvent conserver un code de repli de catégorie et le problème structuré d’origine. Aucun emplacement dans la source, indicateur de position, explication ou modification corrective n’est inventé si les éléments disponibles sont insuffisants. Voir la [politique de présentation et des éléments probants](/docs/diagnostics/presentation/).

Le catalogue précise aussi que ce code ne prouve pas l'intention. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L38)
- [`src/diagnostics/IssueAdapters.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/IssueAdapters.cpp#L93)

<a id="related-diagnostics"></a>

## Documentation associée

- [M0000](/docs/diagnostics/M0000/)
- [M1002](/docs/diagnostics/M1002/)
