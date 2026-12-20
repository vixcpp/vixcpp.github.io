# vix::files::CopyOptions::create_new

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [CopyOptions](/docs/reference/files/types/copyoptions/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr CopyOptions create_new() noexcept
{
    return CopyOptions{DestinationPolicy::create_new};
}
```

Copie uniquement si la destination est absente.

Renvoie une valeur `CopyOptions` dont `destination_policy()` vaut `DestinationPolicy::create_new`. Cette fonction n’accède pas au système de fichiers et ne réserve aucun nom. [`copy_file()`](/docs/reference/files/functions/copy_file/) applique la politique lors de son appel ; une destination déjà existante entraîne une erreur.

## Exemple

```cpp
auto options = vix::files::CopyOptions::create_new();
auto policy = options.destination_policy();
```

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L408)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Copie et renommage](/docs/domains/files/copying-and-renaming/)
- [`CopyOptions`](/docs/reference/files/types/copyoptions/)
- [`DestinationPolicy`](/docs/reference/files/enums/destinationpolicy/)
