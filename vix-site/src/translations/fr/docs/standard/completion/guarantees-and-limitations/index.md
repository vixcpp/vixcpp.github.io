## Garanties et limites de Completion {#guarantees-and-limitations}

Completion convient lorsque le contrat de l'opération distingue Success, Failure et Cancelled. Il possède la valeur ou l'Error active, tandis que `Completion<void>` représente une réussite sans valeur. Une conversion depuis Result préserve la réussite ou l'échec. La valeur d'un `Completion<T>` réussi peut être empruntée ou transférée une fois. Ces propriétés ne signifient pas que toutes les ressources désignées par `T` sont possédées.

| Completion fournit | L'application ou le fournisseur doit fournir |
| --- | --- |
| Trois alternatives terminales | Exécution, planification, attente et politique d'issue finale |
| Stockage d'une valeur ou d'une Error | Synchronisation et publication sûre entre threads |
| Issue d'annulation explicite | Demande, observation et nettoyage de l'annulation |
| Transfert unique de la valeur | Politique des résultats partiels et effets de bord |
| Statut et accès contrôlés | Réessai, rollback, transaction et autorisation applicative |

Il n'existe ni état en attente, ni raison d'annulation intégrée, ni statut de timeout, ni conversion automatique des exceptions, ni agrégation des résultats, ni composition fonctionnelle, ni sérialisation, ni récupération après un accès invalide. Une opération annulée peut avoir eu des effets. `status()` n'indique pas si la valeur d'une réussite a été consommée. Le contenu d'un objet déplacé suit les règles de son type actif. Aucune garantie générale d'ABI ou de performance ne découle du `std::variant` actuel.

Le template principal rejette les références, types qualifiés cv, tableaux, `Error` et `void` ; la spécialisation `void` est disponible. Construire ou déplacer `T` peut lancer une exception, et `take()` consomme avant le déplacement. L'affectation et la construction par défaut sont supprimées. Les accès mutables concurrents exigent une synchronisation externe. Les données d'Error et les vues empruntées possèdent leurs propres [contrats de propriété](/fr/docs/standard/errors/#ownership-and-lifetime).

Pour une opération limitée à Success et Failure, préférer [Result](/fr/docs/standard/results/). Pour une opération en attente ou asynchrone, utiliser le handle du fournisseur concerné ; Completion est la valeur publiée après son achèvement. La [référence](/fr/docs/reference/standard/types/completion/) précise chaque surcharge publique.
