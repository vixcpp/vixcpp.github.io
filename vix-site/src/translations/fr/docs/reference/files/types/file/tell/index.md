# vix::files::File::tell

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [File](/docs/reference/files/types/file/)

Déclaré dans `<vix/files/File.hpp>`

```cpp
[[nodiscard]] vix::Result<std::uint64_t> tell() const;
```

Renvoie la position courante du fichier.

Le décalage absolu courant en octets, ou une `Error` si la position ne peut pas être obtenue.

La position renvoyée est mesurée en octets depuis le début du fichier.

Le fichier doit être ouvert.

Appeler `tell()` sur un `File` fermé termine le processus.

L’appel est synchrone et demande au handle natif son décalage courant. Le qualificatif `const` de la méthode C++ ne rend pas cette observation sûre face aux lectures, écritures, changements de position, fermetures, déplacements ou destructions concurrents du même `File`. La valeur renvoyée est une observation, pas une réservation de la position pour une opération ultérieure.

## Exemple

```cpp
auto position = file.tell();

if (position)
{
    auto byte_offset = position.value();
    // Use the observed byte offset.
}
```

## Code source

- [File.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/File.hpp#L407)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L277)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L310)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Propriété des ressources](/docs/domains/files/resource-ownership/)
- [`vix::Result`](/docs/standard/results-errors/)
