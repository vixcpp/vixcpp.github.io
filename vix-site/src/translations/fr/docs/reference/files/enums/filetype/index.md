# vix::files::FileType

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Énumérations](/docs/reference/files/enums/)

Déclaré dans `<vix/files/FileInfo.hpp>`

```cpp
enum class FileType
{
    regular,   ///< A regular file.
    directory, ///< A directory.
    other      ///< Another filesystem object type.
};
```

Classe un objet du système de fichiers.

Utilisé par FileInfo pour identifier le type général d’un objet du système de fichiers.

## Valeurs

- <a id="regular"></a>`FileType::regular`: Un fichier ordinaire. [Code source](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/FileInfo.hpp#L38)
- <a id="directory"></a>`FileType::directory`: Un répertoire. [Code source](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/FileInfo.hpp#L39)
- <a id="other"></a>`FileType::other`: Un autre type d’objet du système de fichiers. [Code source](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/FileInfo.hpp#L40)

## Exemple

Vérifiez le type fourni par le résultat des métadonnées avant de présumer qu’une taille est disponible :

```cpp
if (metadata.type() == vix::files::FileType::regular && metadata.size())
{
    const auto bytes = *metadata.size();
    // Use the observed size; the file may change afterward.
}
```

[FileInfo](/docs/reference/files/types/fileinfo/) est un instantané des métadonnées, pas un verrou sur l’objet du système de fichiers.

## Code source

- [FileInfo.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/FileInfo.hpp#L36)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
