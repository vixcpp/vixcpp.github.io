# vix::files::WriteOptions::destination_policy

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [WriteOptions](/docs/reference/files/types/writeoptions/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] constexpr DestinationPolicy destination_policy() const noexcept
{
    return policy_;
}
```

Renvoie la politique de destination choisie.

Renvoie par valeur la politique [`DestinationPolicy`](/docs/reference/files/enums/destinationpolicy/) stockée. L’appel n’examine aucune destination et ne modifie pas l’objet. Synchronisez-le avec les affectations au même objet effectuées par un autre thread.

## Exemple

```cpp
auto options = vix::files::WriteOptions::create_new();

if (options.destination_policy() == vix::files::DestinationPolicy::create_new)
{
    // The later write requires an absent destination.
}
```

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L370)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Écriture des fichiers](/docs/domains/files/writing-files/)
- [`DestinationPolicy`](/docs/reference/files/enums/destinationpolicy/)
