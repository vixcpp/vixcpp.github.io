# vix::files::DirectoryEntry::type_hint

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [DirectoryEntry](/docs/reference/files/types/directoryentry/)

Déclaré dans `<vix/files/FileInfo.hpp>`

```cpp
[[nodiscard]] DirectoryEntryTypeHint type_hint() const noexcept
{
    return type_hint_;
}
```

Renvoie le type apparent de l’entrée dans le système de fichiers.

Un `DirectoryEntryTypeHint`.

L’indication peut désigner un fichier ordinaire, un répertoire, un lien symbolique, un autre type ou un type inconnu.

Ne la considérez pas comme une métadonnée faisant autorité. Utilisez `info()` si une consultation actualisée des métadonnées est nécessaire.

L’appel renvoie une valeur sans accéder au système de fichiers. L’indication peut devenir obsolète si le contenu du répertoire change après l’énumération. Une affectation concurrente à la même entrée nécessite une synchronisation.

## Exemple

Étant donné un `DirectoryEntry entry` :

```cpp
if (entry.type_hint() == vix::files::DirectoryEntryTypeHint::regular)
{
    // Treat this as a hint, then inspect metadata if correctness depends on type.
}
```

## Code source

- [FileInfo.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/FileInfo.hpp#L351)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Répertoires](/docs/domains/files/directories/)
- [`DirectoryEntryTypeHint`](/docs/reference/files/enums/directoryentrytypehint/)
