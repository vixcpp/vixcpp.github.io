# Inventaire de couverture documentaire

La référence API est organisée par identité publique. Les [guides des domaines](/docs/domains/) expliquent le comportement associé à ces identités. L’inventaire maintenu suit aussi les en-têtes publics, les commandes de la chaîne d’outils, les formats de manifeste et les codes de diagnostic. La présence d’une route dans l’inventaire indique où la documentation doit se trouver ; elle ne prouve pas que toutes les affirmations de la page ont fait l’objet d’une revue technique.

## Révisions de référence

L’inventaire des commandes, formats et diagnostics de la chaîne d’outils a été établi à partir de la révision du code source Vix 3.0.0 [`53e3ca9`](https://github.com/vixcpp/vix/tree/53e3ca96b8f89355fa272e1c937568025de93f05) et de la révision de la CLI [`076a8be`](https://github.com/vixcpp/cli/tree/076a8be52e91219d7ed5425770acf73f28750440). Les déclarations des références Standard, Process, Network, Concurrency, TLS et HTTP restent liées à leur instantané [`1f9d541`](https://github.com/vixcpp/vix/tree/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6), examiné séparément. Les octets des en-têtes publics inventoriés pour ces groupes ont également été comparés au code source publié de Vix 3.0.2 et sont restés identiques. Les références Files utilisent directement le [code source de Vix 3.0.1](/docs/reference/files/). Le comportement de l’implémentation peut changer même si un en-tête public reste identique ; consultez les historiques de versions concernés. Les exemples locaux indiquant `vix 3.0.0-dev.127227c` constituent des éléments pour cette version de développement, pas une qualification à l’exécution de Vix 3.0.1.

## Groupes d’en-têtes publics

| Groupe | En-têtes dans l’inventaire | Référence |
| --- | ---: | --- |
| Standard | 15 | [API Standard](/docs/reference/standard/) |
| Files | 7 | [API Files](/docs/reference/files/) |
| Concurrency | 2 | [API Concurrency](/docs/reference/concurrency/) |
| Process | 10 | [API Process](/docs/reference/process/) |
| Network | 7 | [API Network](/docs/reference/network/) |
| TLS | 3 | [API TLS](/docs/reference/tls/) |
| HTTP | 2 | [API HTTP](/docs/reference/http/) |

Les nombres comprennent les en-têtes de commodité lorsqu’ils existent. Chaque référence de domaine dispose d’un inventaire des identités et de pages individuelles. Les contrôles de publication couvrent les routes, la recherche et le sitemap ; la revue des contrats au niveau du code source reste un travail éditorial et technique à effectuer pour chaque version.

## Chaîne d’outils et configuration

L’inventaire suit 14 [commandes publiques](/docs/toolchain/commands/), six [formats de manifeste](/docs/toolchain/manifests/) et 38 [identités de diagnostic de la chaîne d’outils](/docs/diagnostics/). Les guides des commandes expliquent les arguments et options. Les pages des manifestes expliquent les champs reconnus et leur validation. Les pages des diagnostics distinguent un code de la chaîne d’outils de l’erreur sous-jacente du compilateur, du système d’exploitation ou d’une bibliothèque.

Les contrôles automatisés comparent l’inventaire aux routes et au contenu publiés. Les contrôles facultatifs du code source et de la CLI publiée nécessitent le dépôt ou l’exécutable correspondant. Ils détectent les entrées manquantes et certaines divergences, sans prouver l’exactitude de chaque contrat de comportement, exemple ou affirmation sur les plateformes.

## Code source

- [Révision du code source Vix 3.0.0 : base de l’inventaire publié](https://github.com/vixcpp/vix/tree/53e3ca96b8f89355fa272e1c937568025de93f05)
- [Révision de la CLI Vix : base des commandes et diagnostics](https://github.com/vixcpp/cli/tree/076a8be52e91219d7ed5425770acf73f28750440)
- [Instantané antérieur des en-têtes publics examinés pour Standard et cinq domaines](https://github.com/vixcpp/vix/tree/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6)
- [Code source utilisé pour comparer les en-têtes publics de Vix 3.0.1](https://github.com/vixcpp/vix/tree/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c)

## Documentation associée

- [Référence API](/docs/reference/)
- [Commandes de la chaîne d’outils](/docs/toolchain/commands/)
- [Manifestes de la chaîne d’outils](/docs/toolchain/manifests/)
- [Diagnostics](/docs/diagnostics/)
