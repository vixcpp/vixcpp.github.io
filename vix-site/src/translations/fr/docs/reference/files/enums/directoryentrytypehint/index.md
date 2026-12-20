# vix::files::DirectoryEntryTypeHint

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Énumérations](/docs/reference/files/enums/)

Déclaré dans `<vix/files/FileInfo.hpp>`

```cpp
enum class DirectoryEntryTypeHint
{
    regular,   ///< Entry appears to be a regular file.
    directory, ///< Entry appears to be a directory.
    symlink,   ///< Entry appears to be a symbolic link.
    other,     ///< Entry appears to have another type.
    unknown    ///< Entry type could not be determined.
};
```

Fournit une indication approximative du type d’une entrée de répertoire.

Le parcours d’un répertoire peut fournir une indication de type sans requête de métadonnées distincte.

Une indication ne fait pas autorité et peut être indisponible, incomplète ou périmée.

Utilisez info() lorsque vous avez besoin des métadonnées actuelles du système de fichiers.

## Valeurs

- <a id="regular"></a>`DirectoryEntryTypeHint::regular`: L’entrée semble être un fichier ordinaire. [Code source](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/FileInfo.hpp#L60)
- <a id="directory"></a>`DirectoryEntryTypeHint::directory`: L’entrée semble être un répertoire. [Code source](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/FileInfo.hpp#L61)
- <a id="symlink"></a>`DirectoryEntryTypeHint::symlink`: L’entrée semble être un lien symbolique. [Code source](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/FileInfo.hpp#L62)
- <a id="other"></a>`DirectoryEntryTypeHint::other`: L’entrée semble avoir un autre type. [Code source](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/FileInfo.hpp#L63)
- <a id="unknown"></a>`DirectoryEntryTypeHint::unknown`: Le type de l’entrée n’a pas pu être déterminé. [Code source](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/FileInfo.hpp#L64)

## Exemple

Une entrée de répertoire peut ne fournir aucune indication de type exploitable :

```cpp
if (entry.type_hint() == vix::files::DirectoryEntryTypeHint::unknown)
{
    auto metadata = vix::files::info(entry.path());
    // Check metadata before using the current filesystem information.
}
```

L’appel distinct à [info()](/docs/reference/files/functions/info/) peut aussi échouer ou observer une entrée qui a changé.

## Code source

- [FileInfo.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/FileInfo.hpp#L58)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
