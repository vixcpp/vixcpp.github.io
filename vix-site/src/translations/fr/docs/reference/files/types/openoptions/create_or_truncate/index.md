# vix::files::OpenOptions::create_or_truncate

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [OpenOptions](/docs/reference/files/types/openoptions/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr OpenOptions create_or_truncate() noexcept
{
    return {FileAccess::write, OpenDisposition::create_or_truncate};
}
```

Renvoie une politique d’écriture seule permettant de créer un fichier ou de tronquer un fichier existant. L’appliquer au moyen de `open()` supprime le contenu antérieur d’un fichier existant.


Cette fonction construit une valeur de politique sans accéder au système de fichiers. [`open()`](/docs/reference/files/functions/open/) demande ensuite l’accès en écriture et crée un fichier absent ou tronque un fichier existant. Un échec d’ouverture ultérieur peut encore survenir après la création ou la troncature de la destination.

## Exemple

```cpp
auto options = vix::files::OpenOptions::create_or_truncate();
auto opened = vix::files::open(path, options);
```

Vérifiez `opened` et tenez compte d’une éventuelle perte du contenu antérieur.

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L186)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Ouverture des fichiers](/docs/domains/files/opening-files/)
- [`OpenOptions`](/docs/reference/files/types/openoptions/)
- [`FileAccess`](/docs/reference/files/enums/fileaccess/)
- [`OpenDisposition`](/docs/reference/files/enums/opendisposition/)
