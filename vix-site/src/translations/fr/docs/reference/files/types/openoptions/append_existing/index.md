# vix::files::OpenOptions::append_existing

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [OpenOptions](/docs/reference/files/types/openoptions/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr OpenOptions append_existing() noexcept
{
    return {FileAccess::write, OpenDisposition::append_existing};
}
```

Renvoie une politique d’ouverture en écriture seule permettant d’ajouter des données à un fichier existant. Appliquer cette politique au moyen de `open()` échoue si le fichier est absent ; les écritures se font à la fin du fichier.


Cette fonction construit une valeur de politique. Elle n’accède pas au système de fichiers et ne réserve aucun fichier. [`open()`](/docs/reference/files/functions/open/) l’applique ultérieurement. La politique renvoyée demande `FileAccess::write` et `OpenDisposition::append_existing` ; l’ouverture échoue si la cible est absente et, si elle réussit, les écritures ajoutent les données à la fin.

## Exemple

```cpp
auto options = vix::files::OpenOptions::append_existing();
auto opened = vix::files::open(path, options);
```

Vérifiez `opened` avant d’utiliser le `File` renvoyé.

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L197)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Ouverture des fichiers](/docs/domains/files/opening-files/)
- [`OpenOptions`](/docs/reference/files/types/openoptions/)
- [`FileAccess`](/docs/reference/files/enums/fileaccess/)
- [`OpenDisposition`](/docs/reference/files/enums/opendisposition/)
