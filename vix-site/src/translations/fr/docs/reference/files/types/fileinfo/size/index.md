# vix::files::FileInfo::size

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [FileInfo](/docs/reference/files/types/fileinfo/)

Déclaré dans `<vix/files/FileInfo.hpp>`

```cpp
[[nodiscard]] const std::optional<std::uint64_t> &size() const noexcept
{
    return size_;
}
```

Renvoie la taille facultative du fichier.

Référence à la taille facultative en octets.

La taille est disponible pour les fichiers ordinaires pris en charge. Elle peut ne pas être disponible pour les répertoires ou les autres objets.

Une taille absente ne signifie pas que le fichier est vide.

La référence renvoyée est valide tant que l’objet `FileInfo` reste vivant et inchangé.

Elle ne doit pas être conservée après l’affectation ou la destruction de cet objet. `info()` fournit actuellement la taille des fichiers ordinaires lorsqu’elle est disponible ; la valeur stockée est une observation qui peut devenir immédiatement obsolète. Un `FileInfo` construit manuellement peut contenir n’importe quelle valeur de taille facultative.

## Exemple

Étant donné un `FileInfo metadata` :

```cpp
if (const auto& size = metadata.size())
{
    std::uint64_t bytes = *size;
    // Use the recorded byte count.
}
```

Incluez `<cstdint>` pour cet extrait.

## Code source

- [FileInfo.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/FileInfo.hpp#L182)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Métadonnées](/docs/domains/files/metadata/)
