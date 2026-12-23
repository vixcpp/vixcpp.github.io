# vix::files::OpenOptions::truncate_existing

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [OpenOptions](/docs/reference/files/types/openoptions/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr OpenOptions truncate_existing() noexcept
{
    return {FileAccess::write, OpenDisposition::truncate_existing};
}
```

Renvoie une politique d’ouverture en écriture seule avec troncature d’un fichier existant. L’appliquer au moyen de `open()` échoue si le fichier est absent ; une ouverture réussie supprime son contenu antérieur.


Cette fonction construit une valeur de politique sans accéder au système de fichiers. [`open()`](/docs/reference/files/functions/open/) demande ensuite l’accès en écriture et la troncature d’un fichier existant. Le fichier doit exister. L’ouverture peut échouer après la troncature ; cette politique ne permet pas de revenir à l’état initial.

## Exemple

```cpp
auto options = vix::files::OpenOptions::truncate_existing();
auto opened = vix::files::open(path, options);
```

N’utilisez cette politique que si la suppression du contenu antérieur est voulue.

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L176)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Ouverture des fichiers](/docs/domains/files/opening-files/)
- [`OpenOptions`](/docs/reference/files/types/openoptions/)
- [`FileAccess`](/docs/reference/files/enums/fileaccess/)
- [`OpenDisposition`](/docs/reference/files/enums/opendisposition/)
