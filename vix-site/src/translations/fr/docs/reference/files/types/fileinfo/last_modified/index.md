# vix::files::FileInfo::last_modified

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [FileInfo](/docs/reference/files/types/fileinfo/)

Déclaré dans `<vix/files/FileInfo.hpp>`

```cpp
[[nodiscard]] const std::optional<vix::WallInstant> &last_modified() const noexcept
{
    return last_modified_;
}
```

Renvoie l’horodatage de la dernière modification.

Référence à la valeur facultative `WallInstant`.

L’horodatage représente la dernière heure de modification signalée pour l’objet.

Sa disponibilité dépend du système de fichiers et de la plateforme.

Cet horodatage utilise l’horloge murale. Il ne convient pas à la mesure d’une durée d’exécution ni à l’application d’une échéance.

La référence renvoyée ne doit pas survivre à l’objet `FileInfo`.

Elle ne doit pas non plus être conservée après l’affectation ou la destruction de cet objet. La valeur est une observation, pas une garantie de l’état actuel. Sous Windows, `info()` peut réussir tout en renvoyant une heure de modification absente si la consultation native correspondante échoue.

## Exemple

Étant donné un `FileInfo metadata` :

```cpp
if (const auto& modified = metadata.last_modified())
{
    auto timestamp = *modified;
    // Use the recorded wall-clock time.
}
```

## Code source

- [FileInfo.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/FileInfo.hpp#L217)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Métadonnées](/docs/domains/files/metadata/)
- [`vix::WallInstant`](/docs/standard/time/)
