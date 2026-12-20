# vix::files::OpenOptions::existing

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [OpenOptions](/docs/reference/files/types/openoptions/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr OpenOptions existing(FileAccess access) noexcept
{
    return {access, OpenDisposition::existing};
}
```

Renvoie une politique permettant d’ouvrir un fichier existant avec le mode `FileAccess` demandé, sans le créer ni le tronquer. L’application de cette politique au moyen de `open()` échoue si le fichier est absent.


Cette fonction construit une politique avec le mode [`FileAccess`](/docs/reference/files/enums/fileaccess/) demandé et `OpenDisposition::existing`. Elle n’effectue aucune recherche ni réservation. [`open()`](/docs/reference/files/functions/open/) l’applique ultérieurement et renvoie une erreur si le fichier est absent.

## Exemple

```cpp
auto options = vix::files::OpenOptions::existing(vix::files::FileAccess::read);
auto opened = vix::files::open(path, options);
```

Vérifiez `opened` avant d’utiliser le `File` renvoyé.

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L143)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Ouverture des fichiers](/docs/domains/files/opening-files/)
- [`OpenOptions`](/docs/reference/files/types/openoptions/)
- [`FileAccess`](/docs/reference/files/enums/fileaccess/)
- [`OpenDisposition`](/docs/reference/files/enums/opendisposition/)
