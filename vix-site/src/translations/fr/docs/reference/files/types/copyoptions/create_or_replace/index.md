# vix::files::CopyOptions::create_or_replace

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [CopyOptions](/docs/reference/files/types/copyoptions/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr CopyOptions create_or_replace() noexcept
{
    return CopyOptions{DestinationPolicy::create_or_replace};
}
```

Copie vers une destination nouvelle ou existante.

Renvoie une valeur `CopyOptions` dont `destination_policy()` vaut `DestinationPolicy::create_or_replace`. Cette fonction n’accède pas au système de fichiers. [`copy_file()`](/docs/reference/files/functions/copy_file/) peut créer la destination ou remplacer le contenu existant lors de son exécution. Un remplacement échoué peut laisser des modifications partielles ; l’implémentation actuelle de la copie présente d’autres limites de correction documentées.

## Exemple

```cpp
auto options = vix::files::CopyOptions::create_or_replace();
auto policy = options.destination_policy();
```

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L424)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Copie et renommage](/docs/domains/files/copying-and-renaming/)
- [`CopyOptions`](/docs/reference/files/types/copyoptions/)
- [`DestinationPolicy`](/docs/reference/files/enums/destinationpolicy/)
