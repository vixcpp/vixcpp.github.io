# vix::files::ReadLimit::bytes

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [ReadLimit](/docs/reference/files/types/readlimit/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] constexpr std::uint64_t bytes() const noexcept
{
    return bytes_;
}
```

Renvoie la limite configurée en octets.

Renvoie la limite incluse de contenu stockée, en octets. C’est le plafond appliqué par [`read_all()`](/docs/reference/files/functions/read_all/) et [`read_utf8()`](/docs/reference/files/functions/read_utf8/) ; il ne représente ni la quantité de mémoire allouée par ces fonctions, ni le nombre d’octets qu’elles liront nécessairement. Cet accesseur n’effectue aucune opération sur le système de fichiers.

## Exemple

```cpp
vix::files::ReadLimit limit{4096};
std::uint64_t ceiling = limit.bytes();
```

Incluez `<cstdint>` pour cet extrait.

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L282)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Lecture des fichiers](/docs/domains/files/reading-files/)
