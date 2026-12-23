# vix::files::FileInfo::type

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [FileInfo](/docs/reference/files/types/fileinfo/)

Déclaré dans `<vix/files/FileInfo.hpp>`

```cpp
[[nodiscard]] FileType type() const noexcept
{
    return type_;
}
```

Renvoie le type de l’objet du système de fichiers.

La classification `FileType`.

La méthode renvoie par valeur le [`FileType`](/docs/reference/files/enums/filetype/) stocké sans interroger le système de fichiers. Un résultat de `info()` reflète une observation passée ; l’objet situé au chemin peut changer ensuite. Les affectations et lectures concurrentes d’un même `FileInfo` nécessitent une synchronisation.

## Exemple

Étant donné un `FileInfo metadata` :

```cpp
if (metadata.type() == vix::files::FileType::regular)
{
    // This value records a regular-file classification.
}
```

## Code source

- [FileInfo.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/FileInfo.hpp#L153)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Métadonnées](/docs/domains/files/metadata/)
- [`FileType`](/docs/reference/files/enums/filetype/)
