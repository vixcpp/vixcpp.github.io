# vix::concurrency::WorkContext

Déclaré dans `<vix/concurrency/ExecutionResource.hpp>`. Vue de l’annulation transmise à une fonction en cours.

## Déclaration publique

```cpp
class WorkContext
{
public:
    [[nodiscard]] CancellationToken cancellation_token() const noexcept;
    [[nodiscard]] bool stop_requested() const noexcept;

private:
    // The resource constructs this view; its state is omitted here.
};
```

## Contrat

Construit par la ressource, pas par le code applicatif. La référence n’est valide que pendant l’appel de la fonction. Copier son jeton conserve l’état d’observation sans posséder la ressource. Une demande ne force pas la terminaison.

`stop_requested()` peut observer une demande transmise simultanément par un autre thread. Cette méthode ne synchronise pas les autres données partagées de la fonction ; leurs accès exigent toujours une synchronisation C++ ordinaire. Ne conservez ni ne partagez le `WorkContext&` après l’appel de la fonction.

## Interface publique

| Membre | Déclaration |
| --- | --- |
| [`cancellation_token`](#cancellation-token) | `CancellationToken cancellation_token() const noexcept;` |
| [`stop_requested`](#stop-requested) | `bool stop_requested() const noexcept;` |

## Contrats des membres

### Jeton d’annulation

`CancellationToken cancellation_token() const noexcept;`

Retourne un jeton d’annulation Standard partagé pour ce travail. Ses rappels peuvent s’exécuter de façon synchrone sur le thread qui formule la demande.

### Demande d’arrêt

`bool stop_requested() const noexcept;`

Indique si l’annulation a été demandée. La fonction décide comment réagir ; elle peut quand même retourner une réussite ou un échec.

## Exemple

Dans une fonction soumise, vérifiez la demande à un point où elle peut s’arrêter sans risque :

```cpp
auto submitted = resource.submit([](vix::concurrency::WorkContext& context)
{
    if (context.stop_requested())
    {
        return 0;
    }

    return 1;
});
```

La valeur retournée reste le résultat réel de la fonction. Consultez [annulation et échéances](/docs/domains/concurrency/cancellation-deadlines/) pour les règles complètes du résultat.

## Code source

- [ExecutionResource.hpp : déclaration publique et comportement en ligne](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp : cycle de vie natif et synchronisation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/src/ExecutionResource.cpp)

## Documentation associée

- [Concepts de Concurrency](/docs/domains/concurrency/)
- [Modèle d’exécution](/docs/domains/concurrency/execution-model/)
- [Référence API de Concurrency](/docs/reference/concurrency/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
