# vix::concurrency::errors::execution_unavailable

Déclaré dans `<vix/concurrency/ExecutionResource.hpp>`. `execution_unavailable` est une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) du domaine `vix.concurrency`, avec le code numérique `2`.

## Déclaration

```cpp
inline constexpr auto execution_unavailable = ErrorIdentity::define<"vix.concurrency">(2);
```

## Émission et traitement

La création n’est pas prise en charge sur des plateformes telles que WASI Preview 2, qui ne fournissent aucun travailleur natif.

**Observation :** `ExecutionResource::create()` retourne un `Result` en échec sur une plateforme sans fournisseur de travailleurs natifs, dont WASI Preview 2.

**Réponse :** Choisissez une cible native prise en charge ou un autre modèle d’exécution sur cette plateforme. Aucune ressource de travail n’est créée.

Les messages peuvent apporter un contexte lisible, mais l’identité constitue la condition exploitable par le programme. Il s’agit d’une identité d’erreur C++ à l’exécution, pas d’un code de diagnostic du Toolchain.

## Exemple

L’application peut choisir un autre chemin d’exécution si les travailleurs natifs sont indisponibles :

```cpp
auto created = vix::concurrency::ExecutionResource::create();

if (!created && created.error().identity() ==
                    vix::concurrency::errors::execution_unavailable)
{
    // Use a supported execution model for this platform.
}
```

## Code source

- [ExecutionResource.hpp : déclaration publique et comportement en ligne](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResourceWasi.cpp : fournisseur d’exécution WASI non pris en charge](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/src/ExecutionResourceWasi.cpp)

## Documentation associée

- [Concepts de Concurrency](/docs/domains/concurrency/)
- [Modèle d’exécution](/docs/domains/concurrency/execution-model/)
- [Référence API de Concurrency](/docs/reference/concurrency/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
