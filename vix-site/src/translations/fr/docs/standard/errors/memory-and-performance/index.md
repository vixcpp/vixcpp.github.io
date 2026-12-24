## Mémoire et performances des erreurs {#memory-and-performance}

Une `ErrorIdentity` contient une vue vers un littéral de domaine statique et un code numérique. Une `Error` stocke une identité, un message `std::string` possédé, un vecteur de `Context` possédé et la propriété partagée d'une cause éventuelle. Taille, alignement, optimisation des petites chaînes et comportement des allocations dépendent de la bibliothèque C++ et de la cible ; une mesure locale n'est pas une promesse ABI.

| Opération | Coût possible |
| --- | --- |
| Définir ou copier une identité | Aucune allocation dynamique du domaine ; copie de valeur. |
| Construire une `Error` avec identité seule | Aucun message, contexte ou cause demandé. |
| Construire un message | La chaîne préparée par l'appelant ou son stockage peut allouer. |
| Ajouter un contexte | La construction de l'argument et la croissance du vecteur peuvent allouer. La surcharge lvalue copie aussi message et contextes existants. |
| Construire une cause | L'état partagé de la cause peut allouer. |
| Copier une `Error` | Message et contextes copiés ; cause partagée, non clonée récursivement. |
| Parcourir les causes | Coût linéaire selon les liens parcourus ; une longue chaîne conserve plusieurs objets `Error`. |

Vix intercepte `std::bad_alloc` pour certaines allocations de diagnostic qu'il contrôle et appelle sa voie interne de terminaison. Il ne transforme **pas** l'épuisement en `Error` récupérable. Une allocation lors de la préparation d'arguments `std::string` ou `Context`, avant l'entrée dans un membre Vix, suit les règles C++ ordinaires. L'aide interne intercepte `std::bad_alloc`, pas toute exception susceptible de provenir d'une chaîne ou d'un conteneur. Sans exceptions C++, elle invoque directement l'opération ; l'échec d'allocation suit alors le runtime et la bibliothèque de cette configuration.

Limitez la croissance des diagnostics à la frontière applicative, surtout lorsque des données utilisateur deviennent des contextes ou que des chaînes de causes sont ajoutées à répétition. Error n'impose aucune limite globale à la longueur du message, au nombre de contextes ou à la profondeur des causes. Les mesures locales et configurations de compilateurs détaillées appartiennent à un rapport d'ingénierie plutôt qu'à une promesse de performance universelle.
