# vix::files::ReadLimit::maximum

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [ReadLimit](/docs/reference/files/types/readlimit/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr ReadLimit maximum() noexcept
{
    return ReadLimit{std::numeric_limits<std::uint64_t>::max()};
}
```

Renvoie la plus grande limite de lecture représentable.

Un `ReadLimit` contenant `UINT64_MAX`.

Cette valeur supprime en pratique la limite de taille au niveau de l’application. Préférez une limite explicite pour le contenu de fichiers non fiables.

La valeur renvoyée ne garantit pas que `read_all()` ou `read_utf8()` pourront allouer assez de mémoire pour contenir un grand fichier. Il s’agit d’une valeur de politique, pas d’une réservation de ressources.

## Exemple

```cpp
auto limit = vix::files::ReadLimit::maximum();
```

Utilisez une limite explicite plus petite lorsque l’application doit borner la taille du contenu accepté.

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L300)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Lecture des fichiers](/docs/domains/files/reading-files/)
- [`ReadLimit`](/docs/reference/files/types/readlimit/)
