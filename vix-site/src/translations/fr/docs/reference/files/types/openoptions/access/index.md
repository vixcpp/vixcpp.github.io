# vix::files::OpenOptions::access

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [OpenOptions](/docs/reference/files/types/openoptions/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] constexpr FileAccess access() const noexcept
{
    return access_;
}
```

Renvoie le mode d’accès configuré.

Renvoie la valeur [`FileAccess`](/docs/reference/files/enums/fileaccess/) demandée. L’appel ne lit que cet objet d’options et n’effectue aucune opération sur le système de fichiers. Synchronisez-le avec les affectations au même objet effectuées par un autre thread.

## Exemple

```cpp
auto options = vix::files::OpenOptions::existing(vix::files::FileAccess::read);

if (options.access() == vix::files::FileAccess::read)
{
    // The option requests read access when open() is called.
}
```

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L215)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Ouverture des fichiers](/docs/domains/files/opening-files/)
- [`FileAccess`](/docs/reference/files/enums/fileaccess/)
