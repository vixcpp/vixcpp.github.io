# Référence API

La [référence des symboles Concurrency](/docs/reference/concurrency/) couvre chaque type, membre et identité d’erreur publics examinés. Les en-têtes publics sont `<vix/concurrency.hpp>` et `<vix/concurrency/ExecutionResource.hpp>` ; l’en-tête général n’ajoute pas d’identité API distincte. Les types internes `detail` et les fonctions d’implémentation des travailleurs ne sont pas des interfaces destinées aux applications.

| Type public | Rôle |
| --- | --- |
| [`ExecutionResource`](/docs/reference/concurrency/types/executionresource/) et [`Options`](/docs/reference/concurrency/types/executionresource-options/) | Possèdent les travailleurs, la capacité, l’admission et l’arrêt. |
| [`WorkOptions`](/docs/reference/concurrency/types/workoptions/) | Échéance absolue facultative pour la soumission. |
| [`WorkContext`](/docs/reference/concurrency/types/workcontext/) | Vue de l’annulation valide pendant l’appel. |
| [`WorkHandle<T>`](/docs/reference/concurrency/types/workhandle/) | Observation partagée et résultat terminal consommable une seule fois. |
| [`ReadySubscription`](/docs/reference/concurrency/types/readysubscription/) | Décision atomique de disponibilité déjà acquise ou transfert d’enregistrement. |
| [`NotificationRegistration`](/docs/reference/concurrency/types/notificationregistration/) | Durée de vie et fin du rappel. |

La [référence des erreurs](/docs/reference/concurrency/errors/) répertorie 19 identités publiques du domaine `vix.concurrency`. Ce sont des valeurs [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) retournées par les opérations de l’API C++. Elles se distinguent des diagnostics du Toolchain. L’inventaire des références est vérifié par rapport à la révision source `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`.

Pour une première opération, créez une `ExecutionResource`, vérifiez son `Result`, puis soumettez une fonction et vérifiez que la ressource l’a acceptée. [Premiers pas](/docs/domains/concurrency/getting-started/) présente un programme complet ; le contrat de [`submit()`](/docs/reference/concurrency/types/executionresource/#submit) précise le travail accepté, le refus faute de capacité et les exigences de durée de vie.

## Code source

- [ExecutionResource.hpp : déclarations publiques et mécanisme de soumission en ligne](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp : implémentation des travailleurs, échéances, notifications et de l’arrêt](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Documentation associée

- [Présentation de Concurrency](/docs/domains/concurrency/)
- [Référence API de Concurrency](/docs/reference/concurrency/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
- [Temps et échéances dans Standard](/docs/standard/time/)
- [Plateformes prises en charge](/docs/domains/concurrency/platform-support/)
