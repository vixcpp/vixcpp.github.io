# Vix Standard

Vix Standard fournit le vocabulaire C++ commun pour les résultats, les erreurs, les issues finales, l’annulation, le temps, les flux et les arguments du programme. Il forme la fondation utilisée par les Domaines Vix, que vous développiez un outil en ligne de commande, une bibliothèque, un compilateur ou un autre logiciel natif. Chaque Domaine définit néanmoins ses propres contrats de ressources, d’exécution et de durée de vie.

Vix complète C++ et sa bibliothèque standard. Continuez à utiliser les conteneurs ordinaires, RAII, `std::chrono` et les exceptions lorsqu’ils conviennent. Choisissez une interface Vix lorsque son identité d’erreur, son issue explicite ou son contrat de coordination aide à concevoir votre logiciel.

## Explorer les concepts

| Famille | Responsabilité |
| --- | --- |
| [Résultats](/docs/standard/results/) | Retourner une valeur ou un échec opérationnel que l’appelant peut traiter. |
| [Erreurs](/docs/standard/errors/) | Donner à un échec une identité stable, une explication, un contexte et éventuellement une cause. |
| [Achèvement](/docs/standard/completion/) | Représenter le succès, l’échec ou l’annulation finale d’une opération. |
| [Annulation](/docs/standard/cancellation/) | Demander et observer un arrêt coopératif. |
| [Temps](/docs/standard/time/) | Représenter des intervalles, des observations d’horloge et des échéances monotones. |
| [Entrées et sorties](/docs/standard/input-output/) | Lire l’entrée standard et écrire les valeurs prises en charge sur la sortie standard. |
| [Arguments du programme](/docs/standard/arguments/) | Emprunter et examiner les arguments transmis à `main`. |

Un `Result` décrit un succès ou un échec achevé. Un `Completion` distingue aussi l’annulation, mais aucun de ces types ne démarre le travail. Une demande d’annulation et une échéance sont des contraintes que le fournisseur d’une opération doit observer ; elles n’arrêtent pas un thread et n’exécutent pas une minuterie.

## En-têtes et portabilité

Incluez l’en-tête de l’interface utilisée, par exemple `<vix/Result.hpp>` ou `<vix/Deadline.hpp>`. L’en-tête pratique `<vix/standard.hpp>` inclut les composants publics du Standard. Sur Android et WASI, il omet volontairement `Print.hpp` et `Input.hpp` ; inclure directement ces en-têtes sur ces cibles est rejeté à la compilation. Les autres en-têtes sont des interfaces C++20, sous réserve de la prise en charge du compilateur et de la bibliothèque standard concernés. Une distribution hôte et un SDK cible Android ou WASI sont des environnements distincts ; voir les [plateformes](/docs/platforms/).

La génération stable actuelle est [Vix 3.0.2](/releases/v3.0.2/). La [référence API](/docs/reference/standard/) décrit les déclarations et les contrats des membres. L’[index des spécifications](/docs/specifications/) précise le statut des textes normatifs ; les brouillons archivés ne créent pas de garanties supplémentaires.

## Dans un logiciel plus vaste

[Files](/docs/domains/files/) retourne des résultats et des erreurs propres à son domaine. [Concurrency](/docs/domains/concurrency/) distingue l’admission d’un travail de son achèvement ultérieur. [Process](/docs/domains/process/) et [Network](/docs/domains/network/) illustrent l’annulation et les échéances. Consultez le Domaine concerné pour connaître l’issue qu’il publie lorsque le travail, l’annulation et les contraintes temporelles se rencontrent.

Le [premier programme](/learn/first-program/) offre un point de départ court. Vous pouvez ensuite choisir une famille ci-dessus ou consulter directement sa [référence API](/docs/reference/standard/).

Les exemples de terminal utilisent Vix 3.0.2 sous Linux x86-64. Un premier appel peut également afficher la progression de la compilation ; les transcriptions montrent les exécutions suivantes et la sortie du programme.
