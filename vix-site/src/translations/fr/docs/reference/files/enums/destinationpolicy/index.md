# vix::files::DestinationPolicy

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Énumérations](/docs/reference/files/enums/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
enum class DestinationPolicy
{
    create_new,       ///< Require the destination not to exist.
    replace_existing, ///< Require and replace an existing destination.
    create_or_replace ///< Create if missing or replace if present.
};
```

Définit la manière dont une opération traite sa destination.

Utilisé par WriteOptions et CopyOptions pour déterminer si une destination existante peut être remplacée.

Le remplacement n’implique pas que les mises à jour du fichier soient atomiques.

## Valeurs

- <a id="create_new"></a>`DestinationPolicy::create_new`: Exige que la destination soit absente. [Code source](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L82)
- <a id="replace_existing"></a>`DestinationPolicy::replace_existing`: Exige une destination existante et la remplace. [Code source](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L83)
- <a id="create_or_replace"></a>`DestinationPolicy::create_or_replace`: Crée la destination si elle est absente ou la remplace si elle existe. [Code source](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L84)

## Exemple

Utilisez une fabrique d’options nommée pour rendre explicite la politique choisie :

```cpp
const auto options = vix::files::WriteOptions::create_new();

if (options.destination_policy() == vix::files::DestinationPolicy::create_new)
{
    // A write using these options requires an absent destination.
}
```

[WriteOptions](/docs/reference/files/types/writeoptions/) et [CopyOptions](/docs/reference/files/types/copyoptions/) sélectionnent cette politique.

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L80)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
