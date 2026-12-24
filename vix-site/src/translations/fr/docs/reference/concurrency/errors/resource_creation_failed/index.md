# vix::concurrency::errors::resource_creation_failed

Déclaré dans `<vix/concurrency/ExecutionResource.hpp>`. `resource_creation_failed` est une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) du domaine `vix.concurrency`, avec le code numérique `3`.

## Déclaration

```cpp
inline constexpr auto resource_creation_failed = ErrorIdentity::define<"vix.concurrency">(3);
```

## Émission et traitement

Par exemple, la création d’un travailleur natif ou une préparation récupérable de la fonction peut empêcher la création ou l’admission.

**Observation :** Dans une compilation avec exceptions, `ExecutionResource::create()` peut retourner cette identité si la création d’un travailleur natif lance une exception ; `submit()` peut la retourner si la préparation de la fonction ou de l’état échoue. Un épuisement des allocations soumis à la politique de Vix Standard peut plutôt terminer le processus.

**Réponse :** Examinez le message d’erreur associé et la disponibilité des ressources système. Une soumission refusée ne s’est pas exécutée ; ne maintenez les entrées empruntées en vie que pour le travail réellement accepté.

Les messages peuvent apporter un contexte lisible, mais l’identité constitue la condition exploitable par le programme. Il s’agit d’une identité d’erreur C++ à l’exécution, pas d’un code de diagnostic du Toolchain.

## Exemple

Un échec de création peut indiquer que les travailleurs natifs n’ont pas pu être établis :

```cpp
auto created = vix::concurrency::ExecutionResource::create();

if (!created && created.error().identity() ==
                    vix::concurrency::errors::resource_creation_failed)
{
    // Inspect the diagnostic message and the host's resource availability.
}
```

## Code source

- [ExecutionResource.hpp : déclaration publique et comportement en ligne](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp : cycle de vie natif et synchronisation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/src/ExecutionResource.cpp)

## Documentation associée

- [Concepts de Concurrency](/docs/domains/concurrency/)
- [Modèle d’exécution](/docs/domains/concurrency/execution-model/)
- [Référence API de Concurrency](/docs/reference/concurrency/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
