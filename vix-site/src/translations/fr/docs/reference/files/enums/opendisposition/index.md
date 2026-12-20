# vix::files::OpenDisposition

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Énumérations](/docs/reference/files/enums/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
enum class OpenDisposition
{
    existing,           ///< Open an existing file; fail if missing.
    open_or_create,     ///< Open an existing file or create it if missing.
    create_new,         ///< Create a new file; fail if it already exists.
    truncate_existing,  ///< Open and truncate an existing file.
    create_or_truncate, ///< Create a file or truncate it if it exists.
    append_existing,    ///< Open an existing file for appending.
    append_or_create    ///< Open for appending or create if missing.
};
```

Définit la manière dont un fichier est ouvert ou créé.

Une OpenDisposition détermine le comportement lorsque le fichier cible existe déjà ou est absent.

Utilisez OpenOptions pour choisir une disposition et le mode d’accès requis.

## Valeurs

- <a id="existing"></a>`OpenDisposition::existing`: Ouvre un fichier existant ; échoue s’il est absent. [Code source](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L49)
- <a id="open_or_create"></a>`OpenDisposition::open_or_create`: Ouvre un fichier existant ou le crée s’il est absent. [Code source](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L50)
- <a id="create_new"></a>`OpenDisposition::create_new`: Crée un nouveau fichier ; échoue s’il existe déjà. [Code source](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L51)
- <a id="truncate_existing"></a>`OpenDisposition::truncate_existing`: Ouvre et tronque un fichier existant. [Code source](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L52)
- <a id="create_or_truncate"></a>`OpenDisposition::create_or_truncate`: Crée un fichier ou le tronque s’il existe. [Code source](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L53)
- <a id="append_existing"></a>`OpenDisposition::append_existing`: Ouvre un fichier existant pour y ajouter des données. [Code source](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L54)
- <a id="append_or_create"></a>`OpenDisposition::append_or_create`: Ouvre un fichier pour y ajouter des données ou le crée s’il est absent. [Code source](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L55)

## Exemple

Une fabrique nommée choisit une disposition et un mode d’accès compatible :

```cpp
const auto options = vix::files::OpenOptions::append_or_create();

if (options.disposition() == vix::files::OpenDisposition::append_or_create)
{
    // Opening preserves existing content and directs writes to the end.
}
```

[OpenOptions](/docs/reference/files/types/openoptions/) fournit les combinaisons prises en charge.

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L47)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
