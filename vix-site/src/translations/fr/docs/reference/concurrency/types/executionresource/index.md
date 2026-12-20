# vix::concurrency::ExecutionResource

Déclaré dans `<vix/concurrency/ExecutionResource.hpp>`. Ressource d’exécution native bornée, dont la propriété est explicite.

## Déclaration publique

```cpp
class ExecutionResource
{
public:
    struct Options
    {
        std::size_t max_concurrency{1};
        std::size_t max_pending{0};
    };

    [[nodiscard]] static Result<ExecutionResource> create(Options options);
    [[nodiscard]] static Result<ExecutionResource> create();

    ExecutionResource(const ExecutionResource&) = delete;
    ExecutionResource& operator=(const ExecutionResource&) = delete;
    ExecutionResource(ExecutionResource&&) noexcept;
    ExecutionResource& operator=(ExecutionResource&&) = delete;
    ~ExecutionResource();

    template <typename F>
    [[nodiscard]] auto submit(F&& callable)
        -> Result<WorkHandle<typename detail::outcome_traits<
            typename detail::invocation_result<std::decay_t<F>>::type>::value_type>>;

    template <typename F>
    [[nodiscard]] auto submit(WorkOptions options, F&& callable)
        -> Result<WorkHandle<typename detail::outcome_traits<
            typename detail::invocation_result<std::decay_t<F>>::type>::value_type>>;

    [[nodiscard]] Result<void> shutdown() noexcept;
    [[nodiscard]] bool is_shutdown() const noexcept;

private:
    // Owning resource state and implementation access omitted from this excerpt.
};
```

Le type de retour final utilise des traits d’implémentation pour normaliser les résultats pris en charge par la fonction. Ces traits `detail` ne constituent pas des points d’extension pour l’application.

## Contrat

Déplaçable seulement ; sa construction passe par `create()`. Un observateur d’échéances accompagne les travailleurs configurés. La soumission est bornée par la capacité. L’arrêt ferme l’admission et attend la fin de toute activité ; il peut bloquer indéfiniment sur du code utilisateur qui ne coopère pas. La destruction depuis un contexte d’arrêt dangereux termine le processus.

Les appels `submit()` concurrents sur une ressource active se disputent la même capacité bornée ; l’admission et la fermeture par l’arrêt sont synchronisées. L’appelant ne doit ni déplacer ni détruire l’objet ressource C++ pendant qu’un autre thread appelle l’un de ses membres. Un `shutdown()` externe peut se chevaucher avec du travail accepté et d’autres appels d’arrêt externes ; son retour réussi établit la fin de l’activité des travailleurs et des notifications. `is_shutdown()` ne signale que la fermeture de l’admission.

## Interface publique

| Membre | Déclaration |
| --- | --- |
| [`create`](#create) | Configuration par défaut ou par [Options](/docs/reference/concurrency/types/executionresource-options/) explicites. |
| [`construction`](#construction) | Construction par déplacement à propriété exclusive ; copie et affectation par déplacement supprimées. |
| [`submit`](#submit) | Accepte une fonction, éventuellement avec des [WorkOptions](/docs/reference/concurrency/types/workoptions/). |
| [`shutdown`](#shutdown) | `Result<void> shutdown() noexcept;` |
| [`is_shutdown`](#is-shutdown) | `bool is_shutdown() const noexcept;` |
| [`destruction`](#destruction) | `~ExecutionResource();` |

## Contrats des membres

### Création

```cpp
[[nodiscard]] static Result<ExecutionResource> create(Options options);

[[nodiscard]] static Result<ExecutionResource> create();
```

La surcharge sans argument utilise un travailleur et aucune place supplémentaire en attente. Une capacité invalide retourne [`invalid_configuration`](/docs/reference/concurrency/errors/invalid_configuration/) ; une exécution native non prise en charge retourne [`execution_unavailable`](/docs/reference/concurrency/errors/execution_unavailable/) ; la création des travailleurs ou de l’état peut retourner [`resource_creation_failed`](/docs/reference/concurrency/errors/resource_creation_failed/).

### Construction

La déclaration publique ci-dessus présente séparément chaque fonction membre spéciale.

La copie est interdite. Le déplacement transfère la propriété exclusive de la ressource et laisse la source sans état d’exécution. L’affectation par déplacement est supprimée.

### Soumission

Les deux déclarations de modèle figurent ci-dessus. La surcharge sans options délègue à `WorkOptions{}`.

Retourne `Result<WorkHandle<T>>` après admission. Une fonction peut accepter `WorkContext&` ou aucun argument et retourner `T`, `void`, `Result<T>` ou `Completion<T>`. La forme avec contexte est choisie si les deux conviennent. La fonction doit être déplaçable et destructible sans lancer d’exception ; une charge utile de réussite non `void` doit être déplaçable sans lancer d’exception. Les références, `Error` comme charge utile de réussite et les charges utiles `Result` ou `Completion` imbriquées sont refusées à la compilation. Les fonctions temporaires ne sont déplacées qu’après admission réussie ; les fonctions nommées peuvent être copiées avant un refus. Une ressource invalide, une admission fermée, une capacité pleine, une échéance expirée ou un échec de préparation retournent des erreurs. Consultez le [modèle d’exécution](/docs/domains/concurrency/execution-model/) pour les états et l’ordre.

### Arrêt

`Result<void> shutdown() noexcept;`

Ferme l’admission, annule le travail en attente, demande l’annulation du travail en cours, termine les notifications et attend la fin des threads. Les appels externes concurrents convergent. Retourne des erreurs d’arrêt propres au contexte si elle est appelée depuis un thread ou un rappel dangereux. Peut attendre indéfiniment du code utilisateur qui ne coopère pas.

### État d’arrêt

`bool is_shutdown() const noexcept;`

Signale la fermeture de l’admission ou un état déplacé. Ne prouve pas la fin de toute activité.

### Destruction

`~ExecutionResource();`

Effectue l’arrêt si la propriété subsiste. Une destruction dangereuse est fatale, car le destructeur ne peut pas signaler une erreur d’arrêt.

## Exemple

```cpp
auto created = vix::concurrency::ExecutionResource::create();

if (created)
{
    auto resource = created.take();
    auto submitted = resource.submit([] { return 42; });

    if (submitted)
    {
        auto completion = submitted.value().take_completion();
        // Inspect both the handle Result and the contained Completion<int>.
    }

    auto stopped = resource.shutdown();
    // Inspect stopped before discarding the resource.
}
```

Le [programme de premiers pas](/docs/domains/concurrency/getting-started/) traite chaque issue et montre la durée de vie complète de la ressource.

## Code source

- [ExecutionResource.hpp : déclaration publique et comportement en ligne](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp : cycle de vie natif et synchronisation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Documentation associée

- [Concepts de Concurrency](/docs/domains/concurrency/)
- [Modèle d’exécution](/docs/domains/concurrency/execution-model/)
- [Référence API de Concurrency](/docs/reference/concurrency/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
