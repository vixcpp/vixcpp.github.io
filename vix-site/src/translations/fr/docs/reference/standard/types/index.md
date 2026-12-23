# Types du Standard

Ces types représentent des valeurs, des états terminaux d’opération, des contraintes temporelles et des vues empruntées sur les arguments.

[`Arguments`](/docs/reference/standard/types/arguments/) emprunte le stockage du point d’entrée du programme. Les résultats et les erreurs décrivent l’issue d’une opération. L’achèvement ajoute un état d’annulation distinct. Les jetons d’annulation et les échéances fournissent des informations que les opérations concernées peuvent observer ; construire l’un ou l’autre n’arrête pas le travail et ne démarre pas de minuterie.

- [`vix::Arguments`](/docs/reference/standard/types/arguments/) : vue empruntée sur les arguments de l’utilisateur dans `main`.
- [`vix::Arguments::iterator`](/docs/reference/standard/types/arguments-iterator/) : itérateur avant sur les chaînes d’arguments empruntées.
- [`vix::Result<T>`](/docs/reference/standard/types/result/) : valeur de réussite ou `Error` liée à une opération.
- [`vix::Result<void>`](/docs/reference/standard/types/result-void/) : réussite sans valeur ou `Error` liée à une opération.
- [`vix::ErrorIdentity`](/docs/reference/standard/types/erroridentity/) : identité stable d’une erreur d’opération, composée d’un domaine et d’un code.
- [`vix::Error`](/docs/reference/standard/types/error/) : valeur de diagnostic possédée pour l’échec récupérable d’une opération.
- [`vix::Error::Context`](/docs/reference/standard/types/error-context/) : contexte de diagnostic possédé sous forme de paire clé-valeur.
- [`vix::Completion<T>`](/docs/reference/standard/types/completion/) : état terminal de réussite, d’échec ou d’annulation.
- [`vix::Completion<void>`](/docs/reference/standard/types/completion-void/) : état terminal sans valeur de réussite.
- [`vix::CancellationSource`](/docs/reference/standard/types/cancellationsource/) : autorité permettant de demander une annulation coopérative.
- [`vix::CancellationToken`](/docs/reference/standard/types/cancellationtoken/) : observation en lecture seule et fonctions de rappel pour une demande d’annulation.
- [`vix::CancellationRegistration`](/docs/reference/standard/types/cancellationregistration/) : handle de durée de vie, déplaçable mais non copiable, pour une fonction de rappel d’annulation.
- [`vix::Duration`](/docs/reference/standard/types/duration/) : intervalle signé en nanosecondes.
- [`vix::MonotonicInstant`](/docs/reference/standard/types/monotonicinstant/) : instant dans le domaine de l’horloge stable propre au processus.
- [`vix::MonotonicClock`](/docs/reference/standard/types/monotonicclock/) : lecture de l’horloge stable C++ pour les durées écoulées et les échéances.
- [`vix::WallInstant`](/docs/reference/standard/types/wallinstant/) : nombre signé de nanosecondes depuis l’époque Unix.
- [`vix::WallClock`](/docs/reference/standard/types/wallclock/) : lecture de l’horloge système pour les horodatages civils.
- [`vix::Deadline`](/docs/reference/standard/types/deadline/) : limite temporelle monotone sans minuterie active.

## Exemple

```cpp
auto deadline = vix::Deadline::after(vix::Duration::milliseconds(500));
if (deadline.reached())
{
    // This check observes time; the Deadline did not interrupt any work.
}
```

Le fragment utilise une échéance monotone. Transmettez-la à une opération qui prend explicitement en charge les échéances lorsqu’il faut limiter une attente.

## Code source

- [standard.hpp : ensemble des en-têtes publics](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/standard/include/vix/standard.hpp)

## Documentation associée

- [Présentation du Standard](/docs/standard/)
- [Référence de l’API Standard](/docs/reference/standard/)
