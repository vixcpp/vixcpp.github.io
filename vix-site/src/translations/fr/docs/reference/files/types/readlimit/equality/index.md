# vix::files::ReadLimit::operator==

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [ReadLimit](/docs/reference/files/types/readlimit/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] constexpr bool operator==(const ReadLimit &) const noexcept = default;
```

Compare deux limites de lecture.

`true` si les deux limites contiennent le même nombre d’octets.

La comparaison générée par défaut examine le nombre stocké ; elle ne compare pas de fichiers et n’effectue aucune lecture. Elle peut être évaluée à la compilation.

## Exemple

```cpp
static_assert(vix::files::ReadLimit{4096} == vix::files::ReadLimit{4096});
```

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L289)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Lecture des fichiers](/docs/domains/files/reading-files/)
- [`ReadLimit`](/docs/reference/files/types/readlimit/)
