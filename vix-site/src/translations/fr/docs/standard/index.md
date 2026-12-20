# Vix Standard

Vix Standard réunit un petit ensemble d’interfaces C++ pour les entrées et sorties d’un programme, l’accès aux arguments, les erreurs des opérations, les états terminaux, l’annulation et le temps. Il fournit un vocabulaire commun aux Domaines Vix. Il ne remplace ni le langage C++, ni sa bibliothèque standard, ni les fonctions du système d’exploitation, ni les bibliothèques tierces. Utilisez les conteneurs, les chaînes, la gestion des ressources par RAII et `<chrono>` de C++ lorsque leurs contrats conviennent ; choisissez une interface Vix lorsque son résultat explicite, son identité ou son contrat d’opération vous est utile.

Les déclarations publiques examinées ici se trouvent dans les 14 en-têtes destinés aux applications sous `standard/include/vix/`, à la révision du code source Vix `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`. L’exécutable installé utilisé pour les exemples annonce `vix 3.0.0-dev.127227c` ; il s’agit d’une autre révision de développement. Les en-têtes sous `vix/detail/` servent à l’implémentation et ne font pas partie de l’API destinée aux applications. L’en-tête commun `<vix/standard.hpp>` inclut les composants publics sans ajouter d’identité supplémentaire.

## Commencer par un programme

[`vix::print()`](/docs/reference/standard/functions/print/) écrit les valeurs prises en charge sur la sortie standard et indique si cet appel a détecté un échec d’écriture. [`vix::input()`](/docs/reference/standard/functions/input/) lit une ligne, tandis que `input<T>()` lit un élément pris en charge et le convertit. [`vix::args()`](/docs/reference/standard/functions/args/) présente les arguments reçus par `main` sous forme de vue empruntée.

```cpp
#include <vix/Print.hpp>

int main()
{
    return vix::print("Hello, Vix!") ? 0 : 1;
}
```

```console
$ vix main.cpp
Hello, Vix!
```

Cette transcription provient d’une exécution directe d’un fichier source déjà présent dans le cache sous Linux x86-64 ; une première exécution peut aussi afficher la progression de la compilation. Le shell gère la redirection des entrées et sorties standard. Vix Standard traite ses propres appels à ces flux, mais n’implémente pas la syntaxe des pipelines du shell.

## États terminaux et erreurs

[`Result<T>`](/docs/reference/standard/types/result/) contient soit une valeur issue d’une réussite, soit une [`Error`](/docs/reference/standard/types/error/). [`Result<void>`](/docs/reference/standard/types/result-void/) exprime une réussite sans valeur. Une erreur possède une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) stable, composée d’un domaine et d’un code ; son message et son contexte aident à comprendre l’échec, mais ne constituent pas son identité utilisable par le programme. Vérifiez un résultat avant d’accéder à sa valeur ou à son erreur. Un accès invalide termine le processus ; il ne produit pas un autre résultat récupérable.

[`Completion<T>`](/docs/reference/standard/types/completion/) atteste de l’état terminal d’une opération qui peut réussir, échouer ou être annulée. Il ne représente pas un travail en attente. Une [`CancellationSource`](/docs/reference/standard/types/cancellationsource/) peut demander l’annulation ; un [`CancellationToken`](/docs/reference/standard/types/cancellationtoken/) permet au travail d’observer cette demande. L’annulation est coopérative : une demande ne prouve pas que le travail s’est arrêté. Les chapitres [Résultats et erreurs](/docs/standard/results-errors/) et [Achèvement et annulation](/docs/standard/completion-cancellation/) expliquent les différences entre ces états.

## Contraintes temporelles

[`Duration`](/docs/reference/standard/types/duration/) stocke un nombre signé de nanosecondes. [`MonotonicClock`](/docs/reference/standard/types/monotonicclock/) sert à mesurer le temps écoulé et à définir les limites d’une [`Deadline`](/docs/reference/standard/types/deadline/). [`WallClock`](/docs/reference/standard/types/wallclock/) produit des horodatages liés au calendrier, qui peuvent reculer si l’horloge système change. Une échéance indique quand un travail cesse d’être utile ; l’opération qui l’emploie doit faire respecter cette contrainte. Voir [Temps et échéances](/docs/standard/time/).

## Utilisation du Standard dans les Domaines

Le Standard fournit des types pour les valeurs et les états terminaux ; chaque Domaine définit néanmoins son propre contrat de ressources, d’opérations et de durée de vie. Voici des exemples tirés des en-têtes publics examinés :

| Domaine | Interfaces du Standard dans son contrat public |
| --- | --- |
| [Files](/docs/domains/files/) | Les opérations sur les fichiers renvoient `Result<T>` ou `Result<void>` et signalent des valeurs `ErrorIdentity` propres au Domaine. |
| [Process](/docs/domains/process/) | La création de processus et les opérations sur les descripteurs de fichiers renvoient un `Result` ; l’attente d’un processus accepte aussi un `CancellationToken` et une `Deadline` facultative, avec un état terminal `Completion`. |
| [Network](/docs/domains/network/) | `Operation<T>` utilise les options d’annulation et d’échéance et produit un `Completion<T>` terminal ; la gestion des connexions utilise `Result`. |
| [Concurrency](/docs/domains/concurrency/) | La soumission d’un travail renvoie un `Result` indiquant son acceptation ; un travail accepté publie un `Completion` et peut observer une annulation ou une échéance. |
| [TLS](/docs/domains/tls/) | La configuration et la construction des canaux utilisent `Result` et des identités d’erreur propres à TLS. |
| [HTTP](/docs/domains/http/) | Les opérations HTTP combinent `Result` avec les handles d’opération Network et des échéances facultatives. |

Une valeur d’erreur ne possède pas de fichier ni de handle d’opération, sauf si son type conteneur le prévoit explicitement. L’annulation et les échéances ne dispensent pas de respecter les règles du Domaine concernant les tampons, les fonctions de rappel et les handles. Consultez le contrat du Domaine concerné avant de libérer les données utilisées par un travail en cours.

## Limites liées aux plateformes et au Toolchain

Les en-têtes examinés ciblent C++20. `Result`, `Error`, `Completion`, l’annulation et le temps sont définis dans des en-têtes ; `input` et `print` refusent actuellement Android et WASI lors de la compilation. La saisie typée de nombres à virgule flottante requiert en outre une bibliothèque standard dotée d’une version de `std::from_chars` pour ces nombres. Un programme source nécessite toujours un compilateur installé et un SDK Vix appropriés. La révision du Toolchain utilisée pour les transcriptions est indiquée séparément plus haut ; un autre SDK peut exposer un contrat différent.

| Comprendre le concept | Consulter l’API |
| --- | --- |
| [Entrées et sorties](/docs/standard/input-output/) | [`print()`](/docs/reference/standard/functions/print/), [`input()`](/docs/reference/standard/functions/input/), [erreurs de saisie](/docs/reference/standard/errors/) |
| [Arguments du programme](/docs/standard/arguments/) | [`args()`](/docs/reference/standard/functions/args/), [`Arguments`](/docs/reference/standard/types/arguments/) |
| [Résultats et erreurs](/docs/standard/results-errors/) | [`Result<T>`](/docs/reference/standard/types/result/), [`Result<void>`](/docs/reference/standard/types/result-void/), [`Error`](/docs/reference/standard/types/error/), [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) |
| [Achèvement et annulation](/docs/standard/completion-cancellation/) | [`Completion<T>`](/docs/reference/standard/types/completion/), [`CompletionStatus`](/docs/reference/standard/enums/completionstatus/), [types d’annulation](/docs/reference/standard/types/) |
| [Temps et échéances](/docs/standard/time/) | [`Duration`](/docs/reference/standard/types/duration/), [horloges et instants](/docs/reference/standard/types/), [`Deadline`](/docs/reference/standard/types/deadline/) |

## Code source

- [standard.hpp : en-tête public commun](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/standard.hpp)
- [Result.hpp : représentation du résultat synchrone](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Result.hpp)
- [Completion.hpp : états terminaux des opérations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Completion.hpp)

## Documentation associée

- [Référence de l’API Standard](/docs/reference/standard/)
- [Domaine Files](/docs/domains/files/)
- [Domaine Network](/docs/domains/network/)
- [Domaine Concurrency](/docs/domains/concurrency/)
- [`vix run`](/docs/toolchain/commands/run/)
- [Plateformes prises en charge](/docs/platforms/)
