# vix::files::ReadLimit::ReadLimit

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [ReadLimit](/docs/reference/files/types/readlimit/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
ReadLimit() = delete;

constexpr explicit ReadLimit(std::uint64_t bytes) noexcept
    : bytes_(bytes)
{
}

ReadLimit(const ReadLimit &) = default;

ReadLimit(ReadLimit &&) noexcept = default;
```

La construction par défaut est supprimée. Construisez explicitement une limite à partir d’un nombre d’octets de type `std::uint64_t` ; les constructions par copie et par déplacement préservent ce nombre. La limite est incluse lorsqu’elle est passée à une lecture intégrale du fichier.

Une limite de zéro n’autorise qu’un contenu vide. Construire la valeur n’examine aucun fichier et n’alloue aucun tampon pour son contenu. Une opération peut encore échouer pour d’autres raisons qu’un dépassement de limite, notamment lors de l’ouverture, de la lecture, de l’allocation ou de la fermeture.

## Exemple

```cpp
vix::files::ReadLimit limit{1024 * 1024};
```

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L261)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Lecture des fichiers](/docs/domains/files/reading-files/)
- [`ReadLimit`](/docs/reference/files/types/readlimit/)
