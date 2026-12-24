# Référence API

La [référence des symboles Concurrency](/docs/reference/concurrency/) couvre chaque type, membre et identité d’erreur publics. Les en-têtes publics sont `<vix/concurrency.hpp>` et `<vix/concurrency/ExecutionResource.hpp>` ; l’en-tête général n’ajoute pas d’identité API distincte. Les types internes `detail` et les fonctions d’implémentation des travailleurs ne sont pas des interfaces destinées aux applications.

| Type public | Rôle |
| --- | --- |
| [`ExecutionResource`](/docs/reference/concurrency/types/executionresource/) et [`Options`](/docs/reference/concurrency/types/executionresource-options/) | Possèdent les travailleurs, la capacité, l’admission et l’arrêt. |
| [`WorkOptions`](/docs/reference/concurrency/types/workoptions/) | Échéance absolue facultative pour la soumission. |
| [`WorkContext`](/docs/reference/concurrency/types/workcontext/) | Vue de l’annulation valide pendant l’appel. |
| [`WorkHandle<T>`](/docs/reference/concurrency/types/workhandle/) | Observation partagée et résultat terminal consommable une seule fois. |
| [`ReadySubscription`](/docs/reference/concurrency/types/readysubscription/) | Décision atomique de disponibilité déjà acquise ou transfert d’enregistrement. |
| [`NotificationRegistration`](/docs/reference/concurrency/types/notificationregistration/) | Durée de vie et fin du rappel. |

La [référence des erreurs](/docs/reference/concurrency/errors/) répertorie 19 identités publiques du domaine `vix.concurrency`. Ce sont des valeurs [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) retournées par les opérations de l’API C++. Elles se distinguent des diagnostics du Toolchain.

Pour une première opération, créez une `ExecutionResource`, vérifiez son `Result`, puis soumettez une fonction et vérifiez que la ressource l’a acceptée. [Premiers pas](/docs/domains/concurrency/getting-started/) présente un programme complet ; le contrat de [`submit()`](/docs/reference/concurrency/types/executionresource/#submit) précise le travail accepté, le refus faute de capacité et les exigences de durée de vie.

<a id="source-code"></a><a id="related-documentation"></a>
