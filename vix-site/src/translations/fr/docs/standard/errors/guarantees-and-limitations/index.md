## Garanties et limites des erreurs {#guarantees-and-limitations}

Utilisez l'identité complète pour les décisions du programme ; utilisez messages, contextes et causes pour expliquer l'échec. Cette distinction stabilise le traitement tout en permettant des diagnostics plus riches. Les limites suivantes comptent lors de la conception d'un contrat de bibliothèque.

| Comportement établi | Limite ou responsabilité de l'appelant |
| --- | --- |
| Domaine et code non nul forment l'identité ; l'égalité compare les deux. | Aucun registre global ne détecte les collisions de sens. Les auteurs conservent les significations publiées. |
| Le littéral de domaine vit pendant tout le programme. | Aucune fabrique publique ne crée des chaînes de domaine arbitraires à l'exécution. L'API n'impose pas de grammaire générale au-delà d'un littéral non vide. |
| Error possède message et chaînes de contexte. | Référence, vue, `span` et pointeur de cause retournés empruntent le stockage du propriétaire. Aucun encodage ou masquage universel. |
| Une cause peut être conservée avec une propriété partagée immuable. | Pas d'agrégation intégrée de causes indépendantes ni de recherche automatique dans la chaîne. |
| Les erreurs peuvent être copiées, déplacées et affectées. | Une modification concurrente du même objet exige une synchronisation. Le contenu diagnostique d'un objet déplacé ne sert pas aux décisions. |
| Certains `std::bad_alloc` durant les opérations de diagnostic contrôlées terminent le processus. | Préparation des arguments et autres exceptions suivent leurs propres règles ; l'épuisement mémoire n'est pas une Error récupérable. |
| Error s'intègre à `Result`. | Aucune conversion automatique de toutes les exceptions C++, erreurs natives ou `std::error_code`. |

Il n'existe ni formatage intégré, ni journalisation, ni sérialisation JSON, ni trace de pile, ni localisation source, ni borne globale de croissance des diagnostics. Ces responsabilités peuvent appartenir à l'application ou à une autre bibliothèque. `ErrorIdentity` ne prouve ni l'origine ni l'authenticité. La disposition et la taille des objets dans une construction donnée ne constituent pas une garantie générale de compatibilité binaire.

La [référence API](/docs/reference/standard/types/error/) précise chaque opération publique. La méthodologie de test appartient à un rapport d'ingénierie distinct de ce contrat destiné aux utilisateurs.
