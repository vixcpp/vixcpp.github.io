# vix::files::FileAccess

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Énumérations](/docs/reference/files/enums/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
enum class FileAccess
{
    read,      ///< Allow reading from the file.
    write,     ///< Allow writing to the file.
    read_write ///< Allow both reading and writing.
};
```

Définit les opérations autorisées sur un fichier ouvert.

## Valeurs

- <a id="read"></a>`FileAccess::read`: Autorise la lecture du fichier. [Code source](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L30)
- <a id="write"></a>`FileAccess::write`: Autorise l’écriture dans le fichier. [Code source](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L31)
- <a id="read_write"></a>`FileAccess::read_write`: Autorise la lecture et l’écriture. [Code source](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L32)

## Exemple

Le mode d’accès et la disposition d’ouverture sont deux choix distincts :

```cpp
const auto options = vix::files::OpenOptions::existing(
    vix::files::FileAccess::read);

// open(path, options) will request read access to an existing file.
```

La fabrique [OpenOptions](/docs/reference/files/types/openoptions/) combine cette valeur avec une disposition d’ouverture.

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L28)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
