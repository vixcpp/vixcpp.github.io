# Mesures de performance

Une affirmation sur les performances doit préciser la charge de travail, l’environnement et le périmètre de mesure. Le temps de construction, l’exécution depuis le cache, la compilation incrémentale, le débit à l’exécution et l’utilisation de la mémoire répondent à des questions différentes. Un seul chiffre ne peut pas les représenter tous.

Les [sources publiques des mesures](https://github.com/vixcpp/vix/tree/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/benchmarks) définissent les premières charges de travail pour la chaîne d’outils et Files, ainsi que les formats des résultats bruts. Elles servent de point de départ à des expériences reproductibles, pas de résultat comparatif publié. Aucun tableau de performances de la version actuelle n’est publié ici tant que la révision exacte du code source, le compilateur, le matériel, le système d’exploitation, l’état du cache, le nombre de répétitions et les observations brutes ne peuvent pas l’accompagner.

[Mesurer le temps entre une modification et un résultat vérifiable](/engineering/research/development-latency/) explique pourquoi la latence de développement dépasse le temps du compilateur. L’[article sur le moteur de construction natif](/engineering/evolution/native-build-engine/) traite des contraintes de correction liées à la mise en cache.
