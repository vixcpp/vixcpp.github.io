# vix::files::OpenOptions::disposition

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [OpenOptions](/docs/reference/files/types/openoptions/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] constexpr OpenDisposition disposition() const noexcept
{
    return disposition_;
}
```

Renvoie la disposition d’ouverture configurée.

Renvoie par valeur la politique [`OpenDisposition`](/docs/reference/files/enums/opendisposition/) choisie. L’appel ne lit que cet objet d’options et n’effectue aucune opération sur le système de fichiers. Synchronisez-le avec les affectations au même objet effectuées par un autre thread.

## Exemple

```cpp
auto options = vix::files::OpenOptions::append_existing();

if (options.disposition() == vix::files::OpenDisposition::append_existing)
{
    // The policy requests append behavior on an existing file.
}
```

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L222)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Ouverture des fichiers](/docs/domains/files/opening-files/)
- [`OpenDisposition`](/docs/reference/files/enums/opendisposition/)
