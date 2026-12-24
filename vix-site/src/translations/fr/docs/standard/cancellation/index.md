# Annulation

Arrêter une opération sans danger exige souvent sa coopération. [`CancellationSource`](/docs/reference/standard/types/cancellationsource/) détient l’autorité de demander l’annulation ; [`CancellationToken`](/docs/reference/standard/types/cancellationtoken/) permet au travail d’observer la demande ; [`CancellationRegistration`](/docs/reference/standard/types/cancellationregistration/) contrôle la durée de vie d’un rappel.

Une demande exprime une intention. Elle ne prouve pas qu’un thread s’est arrêté, qu’une ressource a été libérée ou qu’un [`Completion`](/docs/standard/completion/) Cancelled a été publié. Le fournisseur de l’opération définit comment et quand il s’arrête et quelle issue terminale gagne lorsque le travail s’achève au même moment.

```text
CancellationSource --request_cancel()--> shared request state
                                           |              |
                                    CancellationToken  CancellationToken
                                           |
                                    cooperating operation
                                           |
                              Success / Failure / Cancelled
```

La source détient **l’autorité de demander** l’annulation, et non l’opération. Un jeton observe l’état partagé sans pouvoir demander l’annulation. Un [`CancellationRegistration`](/docs/reference/standard/types/cancellationregistration/) peut relier un rappel à la demande. Aucun de ces objets n’est un handle de thread, un exécuteur, une minuterie ou un résultat en attente.

## Demande et observation {#request-and-observation}

Transmettez le jeton obtenu par [`CancellationSource::token()`](/docs/reference/standard/types/cancellationsource/#token) à l’opération. Les copies de la source et des jetons partagent le même état. Le premier appel à [`request_cancel()`](/docs/reference/standard/types/cancellationsource/#request-cancel) modifie l’indicateur et retourne `true` ; les suivants retournent `false`. [`is_cancel_requested()`](/docs/reference/standard/types/cancellationtoken/#is-cancel-requested) observe cet indicateur, même après la destruction de toutes les sources. Il ne dit **pas** si les rappels ou le travail sont terminés.

**main.cpp**

```cpp
#include <vix/Cancellation.hpp>
#include <vix/Print.hpp>

int main()
{
    vix::CancellationSource source;
    auto first_token = source.token();
    auto second_token = first_token;

    const bool before = first_token.is_cancel_requested();
    const bool first_request = source.request_cancel();
    const bool second_request = source.request_cancel();
    const bool after = second_token.is_cancel_requested();

    return vix::print(before, first_request, second_request, after) ? 0 : 1;
}
```

```console
$ vix main.cpp
false true false true
```

Ce programme ne contient aucun travail à arrêter. Il montre l’état partagé de la demande, et non l’issue terminale d’une opération. Un jeton construit par défaut est vide : son observation retourne `false`, et l’enregistrement d’un rappel *valide et non vide* renvoie un enregistrement vide. Un rappel vide viole le contrat même avec un jeton vide. Le déplacement d’un jeton laisse un jeton vide ; après le déplacement d’une source, seuls `token()`, l’affectation et la destruction conviennent avant sa réaffectation.

## Travail coopératif {#cooperative-work}

**main.cpp**

```cpp
#include <vix/Cancellation.hpp>
#include <vix/Completion.hpp>
#include <vix/Print.hpp>

vix::Completion<int> count_until_cancelled(vix::CancellationToken token)
{
    int completed = 0;
    for (int step = 0; step < 10; ++step)
    {
        if (token.is_cancel_requested())
        {
            return vix::Completion<int>::cancelled();
        }
        ++completed;
    }
    return completed;
}

int main()
{
    vix::CancellationSource source;
    auto token = source.token();
    auto completed = count_until_cancelled(token);
    if (completed.status() != vix::CompletionStatus::Success ||
        !vix::print("Success", completed.take()))
    {
        return 1;
    }

    const bool requested = source.request_cancel();
    auto cancelled = count_until_cancelled(token);
    if (!requested || cancelled.status() != vix::CompletionStatus::Cancelled)
    {
        return 2;
    }
    return vix::print("Cancelled") ? 0 : 1;
}
```

```console
$ vix main.cpp
Success 10
Cancelled
```

Le fournisseur de cet exemple choisit volontairement Cancelled s’il observe la demande avant une étape. Un autre fournisseur peut définir une autre règle en cas de concurrence. Consulter périodiquement le jeton permet au travail de libérer ses propres ressources avant de publier une issue terminale.

### Choisir le point d’arrêt {#cooperative-work--stopping-point}

Une opération coopérative vérifie son jeton aux endroits où elle peut s’arrêter sans danger. Une demande entre deux vérifications peut arriver après un effet de bord. L’opération doit définir si elle termine l’étape courante, abandonne le travail partiel, retourne une valeur partielle selon un contrat distinct, ou publie `Cancelled`. `Completion::cancelled()` construit une issue ; il n’annule pas les effets antérieurs. L’appelant ne peut pas en déduire que les fichiers, transactions, sockets ou buffers de sortie sont intacts.

Si une boucle possède une ressource de sortie, définissez quand la vider, la fermer ou revenir sur les changements avant de retourner. Un rappel peut signaler la demande à un fournisseur bloqué, mais seul celui-ci décide du point où son opération atteint une issue terminale sûre. Le [guide Completion](/docs/standard/completion/#operation-lifecycle) distingue demande, progression et issue terminale.

## Propagation et politique {#propagation-and-policy}

Transmettez un jeton par valeur aux opérations imbriquées lorsqu’elles doivent toutes observer la *même* demande. Une copie partage l’indicateur et évite la création d’une nouvelle source. Un jeton vide signifie qu’aucune source d’annulation n’est associée à cet appel. Si une couche inférieure rencontre une défaillance, conservez son [`Error`](/docs/reference/standard/types/error/) distinct d’un arrêt volontaire. La couche supérieure peut retourner un [`Completion`](/docs/reference/standard/types/completion/) Success, Failure ou Cancelled selon son contrat ; le jeton ne fait pas ce choix.

```text
caller source -> token -> outer operation -> token copy -> inner operation
                            |                              |
                     owns final policy              observes request
```

Une demande peut survenir en même temps qu’une réussite ou qu’une défaillance. L’état public d’annulation ne mémorise que la demande ; il ne fixe aucune priorité entre les issues terminales. Documentez cette priorité à la frontière de l’opération, surtout après des effets de bord externes. Une échéance est une [contrainte temporelle](/docs/standard/time/#deadlines) distincte ; Cancellation n’a ni horloge ni expiration automatique. Vix 3.0.2 ne fournit pas de primitive publique de liaison des sources ni de graphe automatique d’annulation parent/enfant.

## Durée de vie et usage concurrent {#lifetime-and-concurrency}

Une nouvelle source possède un nouvel état partagé. Les copies de la source partagent l’autorité de demander l’annulation ; les jetons partagent son observation. Le premier `request_cancel()` retourne `true` et invoque les rappels ; les suivants retournent `false`. Un résultat `false` ne prouve pas que les rappels démarrés par un autre thread sont terminés. Un jeton par défaut n’a pas d’état et ne signale jamais de demande. Détruire une source ne demande pas l’annulation ; un jeton peut lui survivre.

Après déplacement d’une source, `token()` sur l’objet déplacé retourne un jeton vide. Réaffectez cet objet avant d’appeler `request_cancel()` ou `is_cancel_requested()` sur lui. Des copies indépendantes d’un jeton peuvent être lues depuis plusieurs threads ; la demande et son observation concurrentes sont coordonnées. Ne réaffectez ni ne déplacez le *même* objet source ou jeton depuis plusieurs threads sans synchronisation.

Les rappels peuvent réduire le délai de réaction, mais leur destruction et leurs captures exigent plus d’attention. Lisez [rappels et durée de vie](/docs/standard/cancellation/#callbacks) avant de les utiliser. L’état et les enregistrements peuvent allouer ; `request_cancel()` peut bloquer pendant l’exécution des rappels. Les références de la [source](/docs/reference/standard/types/cancellationsource/) et du [jeton](/docs/reference/standard/types/cancellationtoken/) donnent les membres exacts.

## Coûts et limites {#cost-and-limits}

La création d’une source alloue un état partagé. Les copies d’une source ou d’un jeton partagent cet état ; elles ne dupliquent pas les rappels enregistrés. L’enregistrement d’un rappel peut allouer pour `std::function` et pour son stockage partagé. Une demande parcourt les rappels enregistrés et exécute les rappels retenus synchroniquement ; sa durée dépend du code utilisateur et n’a pas de borne fixe. Une opération qui sonde son jeton détermine elle-même la fréquence des vérifications et donc son délai de réaction. Il n’existe ni file globale d’annulation, ni ordonnanceur, ni garantie d’équité, ni budget automatique de ressources.

`request_cancel()` est `noexcept`, mais cela ne rend pas le code des rappels exempt d’exceptions. Une exception échappant à un rappel termine le processus. Les échecs d’allocation aux points contrôlés par Vix suivent sa politique interne et ne deviennent pas un résultat d’annulation récupérable. Les allocations de l’application et la construction des arguments gardent leur comportement C++ ordinaire. Consultez les [rappels](/docs/standard/cancellation/#callbacks) pour les règles de durée de vie avant de capturer une référence.
