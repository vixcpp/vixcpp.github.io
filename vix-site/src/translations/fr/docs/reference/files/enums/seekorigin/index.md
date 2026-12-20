# vix::files::SeekOrigin

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Énumérations](/docs/reference/files/enums/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
enum class SeekOrigin
{
    begin,   ///< Offset relative to the beginning of the file.
    current, ///< Offset relative to the current file position.
    end      ///< Offset relative to the end of the file.
};
```

Définit la position de référence pour un déplacement dans un fichier.

## Valeurs

- <a id="begin"></a>`SeekOrigin::begin`: Décalage par rapport au début du fichier. [Code source](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L65)
- <a id="current"></a>`SeekOrigin::current`: Décalage par rapport à la position actuelle dans le fichier. [Code source](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L66)
- <a id="end"></a>`SeekOrigin::end`: Décalage par rapport à la fin du fichier. [Code source](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L67)

## Exemple

Vérifiez la position obtenue après un déplacement dans un fichier ouvert :

```cpp
auto positioned = file.seek(0, vix::files::SeekOrigin::begin);

if (positioned)
{
    const auto offset = positioned.value();
    // offset is the resulting position, measured from the file start.
}
```

Voir [File::seek()](/docs/reference/files/types/file/seek/) pour les décalages invalides et les échecs du système d’exploitation.

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L63)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
