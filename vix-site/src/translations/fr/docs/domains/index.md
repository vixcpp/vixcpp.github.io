# Domaines

Un Domaine applique les concepts du Standard à une capacité du système. Files, Process, Network, Concurrency, TLS et HTTP sont les six Domaines intégrés à Vix.cpp. Cette intégration situe chaque capacité dans la plateforme. Elle ne signifie pas que toutes ses opérations ont été qualifiées sur chaque système hôte ou pour toutes les charges de travail.

- [Files](/docs/domains/files/) traite des chemins, des lectures et écritures bornées, ainsi que des métadonnées.
- [Process](/docs/domains/process/) lance et observe les processus enfants natifs.
- [Network](/docs/domains/network/) gère les connexions TCP, les écouteurs et les opérations asynchrones.
- [Concurrency](/docs/domains/concurrency/) fournit des moyens d'exécution et de coordination bornés.
- [TLS](/docs/domains/tls/) établit des canaux authentifiés au-dessus de Network.
- [HTTP](/docs/domains/http/) gère l'analyse, le cadrage et les échanges HTTP/1.1.

Une application choisit les capacités dont elle a besoin. La présence de TLS dans le SDK ne doit pas imposer ses dépendances d'exécution à un programme C++ ordinaire ou à un programme utilisant uniquement HTTP. Les limites de chaque plateforme et de ses bibliothèques d'exécution sont précisées dans la section [plateformes prises en charge](/docs/platforms/).
