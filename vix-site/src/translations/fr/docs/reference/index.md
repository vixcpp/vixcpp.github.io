# Référence API

Les en-têtes publics d’un SDK Vix.cpp correspondant à la distribution définissent les interfaces appelables exactes. Les pages ci-dessous expliquent les contrats associés à ces déclarations. Elles suivent les groupes d’en-têtes fournis avec le SDK publié. Standard, Files, Process, Network, Concurrency, TLS et HTTP disposent de références par symbole.

- [Modèle de programmation Standard](/docs/standard/) et [référence API Standard](/docs/reference/standard/)
- [Domaine Files](/docs/domains/files/) et [référence API Files](/docs/reference/files/)
- [Process](/docs/domains/process/) et [référence API Process](/docs/reference/process/)
- [Network](/docs/domains/network/) et [référence API Network](/docs/reference/network/)
- [Concurrency](/docs/domains/concurrency/) et [référence API Concurrency](/docs/reference/concurrency/)
- [Domaine TLS](/docs/domains/tls/) et [référence API TLS](/docs/reference/tls/)
- [Domaine HTTP](/docs/domains/http/) et [référence API HTTP](/docs/reference/http/)

Standard expose les résultats, les erreurs, l’achèvement, l’annulation, les échéances, les horloges, l’entrée, la sortie et l’accès aux arguments dans les en-têtes `<vix/*.hpp>`. Files, Process, Network, Concurrency, TLS et HTTP forment des groupes d’en-têtes distincts sous `<vix/<domain>/...>`. Les en-têtes HTTP comprennent les compositions HTTP et HTTPS. N’importez que les capacités nécessaires à votre cible et utilisez un SDK de la même version pour connaître précisément les surcharges et les identités d’erreur.

L’[inventaire de couverture documentaire](/docs/reference/coverage/) associe les en-têtes et identités publics publiés à leurs références maintenues. Il indique explicitement les lacunes. La version de la CLI installée et celle du SDK doivent correspondre lorsque vous compilez un exemple ; les liens vers le code source sur chaque page pointent vers la révision examinée.

## Code source

- Les [en-têtes publics Standard](https://github.com/vixcpp/vix/tree/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix) définissent les interfaces communes de résultat, d’erreur, d’achèvement, de temps, d’entrée et de sortie.
- Les [en-têtes publics des domaines](https://github.com/vixcpp/vix/tree/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains) contiennent les interfaces distinctes de Files, Process, Network, Concurrency, TLS et HTTP.

## Documentation associée

- [Couverture documentaire](/docs/reference/coverage/)
- [Spécifications](/docs/specifications/)
- [Plateformes](/docs/platforms/)
