# vix::concurrency::errors::invalid_configuration

Déclaré dans `<vix/concurrency/ExecutionResource.hpp>`. `invalid_configuration` est une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) du domaine `vix.concurrency`, avec le code numérique `1`.

## Déclaration

```cpp
inline constexpr auto invalid_configuration = ErrorIdentity::define<"vix.concurrency">(1);
```

## Émission et traitement

Signalée lorsque max_concurrency vaut zéro, que la capacité totale demandée déborde ou que les tailles demandées dépassent les limites des conteneurs pris en charge.

**Observation :** `ExecutionResource::create()` retourne un `Result` en échec avant qu’une ressource utilisable existe.

**Réponse :** Fixez `max_concurrency` à au moins un et choisissez des valeurs dont la somme et les tailles de conteneur sont prises en charge. C’est une erreur de configuration ; réessayer les mêmes valeurs ne sert à rien.

Les messages peuvent apporter un contexte lisible, mais l’identité constitue la condition exploitable par le programme. Il s’agit d’une identité d’erreur C++ à l’exécution, pas d’un code de diagnostic du Toolchain.

## Exemple

Vérifiez la création de la ressource avant de soumettre du travail :

```cpp
vix::concurrency::ExecutionResource::Options options{};
options.max_concurrency = 0;

auto created = vix::concurrency::ExecutionResource::create(options);

if (!created && created.error().identity() ==
                    vix::concurrency::errors::invalid_configuration)
{
    // Choose a positive worker count before trying again.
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
