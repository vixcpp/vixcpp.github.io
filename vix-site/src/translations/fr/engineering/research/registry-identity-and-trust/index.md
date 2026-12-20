# L’identité d’un paquet ne se réduit pas à son nom

La distribution indépendante de paquets exige une identité qui résiste aux changements de lieu de téléchargement. Un nom et une version ne suffisent pas lorsque plusieurs autorités ou éditeurs peuvent utiliser le même nom. Le modèle de paquets de Vix comprend l’identité du registre, l’éditeur, le nom du paquet et la version sélectionnée. L’URL du point de service indique au client où joindre une autorité ; elle ne remplace pas l’identité logique du paquet.

Cette séparation compte pendant la résolution. Un projet demande un paquet auprès d’une autorité donnée. Le résolveur choisit une version, consigne une version exacte et l’identité du contenu dans un verrouillage, puis l’acquisition vérifie les octets téléchargés par rapport à cette identité. Si l’autorité change alors qu’un verrouillage contient encore le même nom de paquet, il s’agit d’une décision de confiance, pas seulement d’une nouvelle adresse de miroir.

## Trois contrôles différents

| Question | Éléments pertinents |
| --- | --- |
| Ces octets sont-ils ceux sélectionnés par le verrouillage ? | Empreinte du contenu vérifiée par rapport à l’objet acquis. |
| Qui affirme que cette version et cette empreinte vont ensemble ? | Métadonnées de l’autorité authentifiées au moyen d’une clé de confiance configurée. |
| Cette affirmation est-elle assez récente pour la politique appliquée ? | Séquence et fraîcheur de l’instantané, selon la politique de l’application ou du client. |

Une empreinte détecte les changements d’octets par rapport à une empreinte attendue. Elle ne peut pas authentifier l’origine de cette valeur attendue. Une signature authentifie une affirmation à l’aide d’une clé de confiance ; elle ne détermine pas à elle seule quel éditeur peut posséder un espace de noms ni si un ancien instantané signé, mais valide, reste acceptable. Les contrôles de retour en arrière aident après qu’un client a observé un état plus récent, tandis que le premier contact présente une autre limite de fraîcheur. Ces propriétés ne doivent pas être résumées par « le fichier de verrouillage est sûr ».

La publication possède ses propres transitions d’état. Préparer et hacher une arborescence source, la soumettre à un point de service, recevoir une acceptation, indexer la version et permettre à un consommateur de récupérer son contenu sont des événements distincts. Une réponse de soumission réussie ne prouve pas que le paquet est déjà découvrable ou installable. Le comportement actuel des commandes et du résolveur relève de la [documentation sur la gestion des paquets](/docs/toolchain/dependencies/) ; cet article explique pourquoi ces étapes restent séparées.

Dans le code source actuel de la CLI, le [routage des autorités](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/RegistryAuthority.cpp) et le [traitement des publications](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/PackagePublication.cpp) forment des frontières d’implémentation distinctes. Le système actuel n’établit pas de contrat complet et spécifié indépendamment pour l’interopérabilité avec des registres tiers. Une application reste aussi responsable de l’évaluation des paquets qu’elle choisit d’exécuter ou de lier ; l’intégrité d’un paquet ne prouve pas la sûreté de son code source.
