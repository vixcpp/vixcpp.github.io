# vix::files::FileInfo::FileInfo

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [FileInfo](/docs/reference/files/types/fileinfo/)

Déclaré dans `<vix/files/FileInfo.hpp>`

```cpp
FileInfo(FileType type,
         std::optional<std::uint64_t> size,
         std::optional<vix::WallInstant> last_modified) noexcept
    : type_(type),
      size_(size),
      last_modified_(last_modified)
{
}
```

Construit des métadonnées de système de fichiers.

`type` : type de l’objet du système de fichiers. `size` : taille facultative en octets. `last_modified` : horodatage facultatif de la dernière modification.

`std::nullopt` indique qu’une métadonnée n’est pas disponible.

La construction stocke directement les trois valeurs, sans interroger le système de fichiers ni vérifier leur cohérence. Un `FileInfo` créé manuellement décrit les valeurs fournies par l’appelant ; seul un résultat de [`info()`](/docs/reference/files/functions/info/) représente une observation du système de fichiers. L’objet possède toutes les valeurs stockées.

## Exemple

Représentez l’observation d’un fichier ordinaire sans heure de modification disponible :

```cpp
vix::files::FileInfo metadata{
    vix::files::FileType::regular,
    std::uint64_t{128},
    std::nullopt};
```

Incluez `<optional>` et `<cstdint>` pour cet extrait.

## Code source

- [FileInfo.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/FileInfo.hpp#L139)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Métadonnées](/docs/domains/files/metadata/)
- [`FileInfo`](/docs/reference/files/types/fileinfo/)
- [`FileType`](/docs/reference/files/enums/filetype/)
- [`vix::WallInstant`](/docs/standard/time/)
