# vix::files::CopyOptions::replace_existing

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [CopyOptions](/docs/reference/files/types/copyoptions/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr CopyOptions replace_existing() noexcept
{
    return CopyOptions{DestinationPolicy::replace_existing};
}
```

Copie sur une destination existante.

Renvoie une valeur `CopyOptions` dont `destination_policy()` vaut `DestinationPolicy::replace_existing`. Cette fonction n’accède pas au système de fichiers. [`copy_file()`](/docs/reference/files/functions/copy_file/) exige une destination existante et prépare les nouveaux octets avant de la remplacer. Un transfert échoué préserve la destination existante. Les modifications concurrentes de l’espace de noms et la persistance en cas de panne ne sont pas couvertes.

## Exemple

```cpp
auto options = vix::files::CopyOptions::replace_existing();
auto policy = options.destination_policy();
```

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L417)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Copie et renommage](/docs/domains/files/copying-and-renaming/)
- [`CopyOptions`](/docs/reference/files/types/copyoptions/)
- [`DestinationPolicy`](/docs/reference/files/enums/destinationpolicy/)
