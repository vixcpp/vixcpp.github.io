# vix::files::DirectoryEntry

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [DirectoryEntry](/docs/reference/files/types/directoryentry/)

Déclaré dans `<vix/files/FileInfo.hpp>`

Extrait de l’interface publique ; les corps des fonctions définies dans l’en-tête et l’état privé sont omis.

```cpp
class DirectoryEntry
{
public:
    DirectoryEntry(Path path, DirectoryEntryTypeHint type_hint) noexcept;

    DirectoryEntry(const DirectoryEntry &) = default;

    DirectoryEntry(DirectoryEntry &&) noexcept = default;

    DirectoryEntry &operator=(const DirectoryEntry &) = default;

    DirectoryEntry &operator=(DirectoryEntry &&) noexcept = default;

    [[nodiscard]] const Path &path() const noexcept;
    [[nodiscard]] DirectoryEntryTypeHint type_hint() const noexcept;
};
```

Représente une entrée découverte pendant le parcours d’un répertoire.

`DirectoryEntry` fournit un chemin possédé et une classification indicative du type d’une entrée de répertoire.

Les entrées proviennent de [`DirectoryIterator::next()`](/docs/reference/files/types/directoryiterator/next/). Une entrée ne possède aucun handle de fichier ouvert et peut survivre à l’itérateur.

Chaque entrée contient :

- Un `Path` identifiant l’entrée découverte.

- Un `DirectoryEntryTypeHint` décrivant son type apparent.

**Indications de type.** Une indication de type permet une classification légère.

Elle ne garantit ni que l’entrée existe encore ni que son type est resté inchangé.

Si une nouvelle consultation des métadonnées est nécessaire, utilisez [`vix::files::info()`](/docs/reference/files/functions/info/). Une consultation ultérieure peut encore entrer en concurrence avec des modifications du système de fichiers.

**Propriété.** `DirectoryEntry` possède sa valeur `Path`.

Il peut être copié ou déplacé indépendamment de l’itérateur qui l’a produit.

`DirectoryEntry` ne conserve aucun handle de fichier ouvert.


## Membres publics

- [`DirectoryEntry`](/docs/reference/files/types/directoryentry/constructor/) : construit une entrée de répertoire.
- [`operator=`](/docs/reference/files/types/directoryentry/assignment/) : affecte une entrée de répertoire par copie.
- [`path`](/docs/reference/files/types/directoryentry/path/) : retourne le chemin de l'entrée dans le système de fichiers.
- [`type_hint`](/docs/reference/files/types/directoryentry/type_hint/) : retourne le type apparent de l'entrée.

## Exemple

Étant donné un `DirectoryEntry entry` obtenu à partir d’un itérateur de répertoire :

```cpp
const vix::files::Path &path = entry.path();
auto hint = entry.type_hint();
```

`path` emprunte une référence à `entry`. L’indication de type ne garantit pas l’état actuel des métadonnées ; utilisez `info()` si le type réel importe. Voir [répertoires](/docs/domains/files/directories/).

## Code source

- [FileInfo.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/FileInfo.hpp#L276)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Répertoires](/docs/domains/files/directories/)
