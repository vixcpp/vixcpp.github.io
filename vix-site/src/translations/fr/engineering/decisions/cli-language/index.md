# Les commandes doivent nommer le travail, pas les mécanismes

Un outil de développement accumule des mécanismes : compilateurs, ordonnanceurs de graphes, caches, magasins de paquets et moteurs de compatibilité. Exposer chacun d’eux comme une commande de premier rang complique l’apprentissage de l’interface et lie les scripts à des choix d’implémentation. Vix organise plutôt ses commandes courantes autour des intentions du développeur : créer un projet, construire une cible, exécuter un programme, lancer des tests ou gérer une dépendance.

```console
vix new example
vix build
vix run
```

Ces mots restent utiles même si l’implémentation de la construction native change. La distinction apparaît particulièrement dans les projets natifs. Un `vix.toml` décrit des cibles Vix ; il n’oblige pas l’utilisateur à maintenir un projet CMake. La compatibilité CMake est une voie distincte pour les projets qui utilisent déjà CMake. La [documentation de la chaîne d’outils](/docs/toolchain/) indique la syntaxe prise en charge de chaque commande actuelle.

## Qu’est-ce qui mérite une option ?

Une option doit décrire un choix stable et compréhensible pour le développeur : une cible, une configuration, une plateforme, un nombre de tâches ou un argument du programme. Une clé de cache du moteur, un signal de vie de l’ordonnanceur ou un nœud interne du graphe n’ont pas ce rôle. Les exposer dans la syntaxe ordinaire d’une commande ferait passer un détail d’implémentation pour un concept permanent de l’utilisateur.

Certains utilisateurs ont néanmoins besoin de commandes propres à un moteur. Une frontière de compatibilité nommée peut les exposer sans suggérer que tous les projets natifs comprennent les mêmes options. Les arguments du compilateur et de l’éditeur de liens pour un fichier source unique, les arguments de configuration CMake pour un projet CMake externe et les arguments transmis au programme à l’exécution forment trois canaux différents. Les rassembler dans une liste finale ambiguë risque d’envoyer une option au mauvais processus. Lorsqu’un canal est pris en charge, la référence de la commande doit en définir explicitement la frontière.

Le principe limite aussi les commandes propres à un domaine d’application. Vix est [une plateforme de programmation C++ pour le développement de logiciels natifs](/docs/) : sa CLI fondamentale ne doit donc pas présumer qu’un projet est un serveur, un site web ou une autre catégorie d’application. Un projet peut construire un tel logiciel sans inscrire son architecture dans la grammaire de la chaîne d’outils.

Il n’existe pas de liste intemporelle de commandes parfaites. L’exécution directe d’un fichier source, par exemple, est actuellement prise en charge aux côtés des commandes de projet. La décision durable consiste à parler du travail dans l’interface publique et à documenter explicitement les contrôles exceptionnels de compatibilité. L’[implémentation de la commande Build](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/BuildCommand.cpp) illustre cette frontière.
