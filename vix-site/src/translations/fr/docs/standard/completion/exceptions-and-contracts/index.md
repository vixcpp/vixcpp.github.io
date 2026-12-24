## Exceptions et contrats de Completion {#exceptions-and-contracts}

Quatre événements exigent des traitements différents : un Failure opérationnel stocke une [`Error`](/fr/docs/reference/standard/types/error/) ; une exception C++ peut se propager pendant la construction ou le déplacement de `T` ; un accès invalide viole le contrat de programmation de Completion ; un diagnostic de compilation rejette une expression ou un type non pris en charge. Aucun de ces événements n'est interchangeable avec un autre. Completion ne capture pas les exceptions arbitraires pour les convertir en Failure.

### Matrice des accès {#exceptions-and-contracts--access-matrix}

| Membre | Success disponible | Success consommé | Failure | Cancelled |
| --- | --- | --- | --- | --- |
| `status()` | Oui | Oui | Oui | Oui |
| `value()` | Oui | Non | Non | Non |
| `take()` | Oui | Non | Non | Non |
| `error()` | Non | Non | Oui | Non |

Un appel à `value()`, `take()` ou `error()` dans le mauvais état, ou l'accès répété à une valeur consommée, emprunte le chemin interne de violation de contrat et termine le processus. Ce ne sont pas des échecs Completion récupérables. Les surcharges rvalue sont également concernées. `Completion<void>` ne possède ni `value()` ni `take()` ; son `error()` exige Failure. Tester les terminaisons dans des processus enfants séparés, pas au sein de la suite normale des exemples. Le texte diagnostique et le code de sortie peuvent varier selon les systèmes.

### Exception pendant un transfert {#exceptions-and-contracts--an-exception-during-transfer}

`take()` marque la valeur comme consommée **avant** de demander le déplacement de `T`. Si le constructeur de déplacement de `T` lance une exception, celle-ci peut se propager, le statut reste Success et un nouvel appel à `take()` viole le contrat. L'application ne doit pas transformer cette situation en un nouveau Failure sans décision explicite. Si un transfert récupérable importe, choisir un `T` approprié et concevoir l'opération selon ses garanties d'exception.

Copier un Completion copie l'alternative active et l'indicateur de consommation. Une copie d'un Completion consommé reste consommée. Déplacer le Completion invoque le constructeur de déplacement de l'alternative et transfère l'indicateur dans la destination ; ce n'est pas l'équivalent de `take()`. Ne pas supposer que la source déplacée devient Cancelled ou que sa valeur devient vide. Inspecter la destination, puis détruire la source ou créer un autre objet. L'affectation est supprimée.

Le constructeur de déplacement est conditionnellement `noexcept` selon le `std::variant` sous-jacent. `take()` est conditionnellement `noexcept` selon le constructeur de déplacement de `T`. Les autres constructeurs peuvent invoquer la construction de `T` ou d'Error et suivre leurs propres règles d'exception. La [référence API](/fr/docs/reference/standard/types/completion/) donne les signatures exactes.

### Restrictions à la compilation {#exceptions-and-contracts--compile-time-restrictions}

`Completion<T>` rejette les références, les valeurs qualifiées cv, les tableaux, `Error` et `void` dans le template principal. Utiliser la spécialisation `void` pour une réussite sans valeur. Le type n'a ni constructeur par défaut, ni affectation, ni conversion booléenne. Certaines opérations, comme la copie d'un Completion contenant un `T` non copiable, sont indisponibles à cause du type stocké. L'absence de `static_assert` pour un autre type ne garantit pas à elle seule que tous ses constructeurs et opérations compileront.
