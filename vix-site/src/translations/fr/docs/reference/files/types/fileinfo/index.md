# vix::files::FileInfo

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [FileInfo](/docs/reference/files/types/fileinfo/)

Déclaré dans `<vix/files/FileInfo.hpp>`

Extrait de l’interface publique ; les corps des fonctions définies dans l’en-tête et l’état privé sont omis.

```cpp
class FileInfo
{
public:
    FileInfo(FileType type,
             std::optional<std::uint64_t> size,
             std::optional<vix::WallInstant> last_modified) noexcept;

    [[nodiscard]] FileType type() const noexcept;
    [[nodiscard]] const std::optional<std::uint64_t> &size() const noexcept;
    [[nodiscard]] const std::optional<vix::WallInstant> &last_modified() const noexcept;
};
```

Décrit les métadonnées d’un objet du système de fichiers.

`FileInfo` fournit des informations sur un fichier, un répertoire ou un autre objet du système de fichiers.

Il contient :

- Le type de l’objet du système de fichiers.

- Une taille facultative du fichier en octets.

- Un horodatage facultatif de la dernière modification.

Obtenez une observation `FileInfo` avec [`vix::files::info()`](/docs/reference/files/functions/info/), ou construisez une valeur directement à partir de métadonnées connues. Une construction directe n’interroge ni ne valide le système de fichiers.

**Métadonnées facultatives.** Certaines métadonnées peuvent ne pas être disponibles pour tous les objets ou toutes les plateformes.

Vérifiez toujours `size()` et `last_modified()` avant d’accéder à leurs valeurs.

**Sémantique de valeur.** `FileInfo` stocke ses métadonnées par valeur. Il ne possède et ne conserve aucun fichier ouvert.

Un résultat de `info()` est un instantané des métadonnées observées pendant l’appel, sous réserve des consultations natives distinctes effectuées par le fournisseur. Le contenu et les attributs peuvent changer ensuite. `FileInfo` ne possède lui-même aucune ressource active. Ses accesseurs `const` peuvent être utilisés sur des copies indépendantes ; synchronisez les lectures avec les affectations au même objet.


## Membres publics

- [`FileInfo`](/docs/reference/files/types/fileinfo/constructor/) : construit les métadonnées d'un objet du système de fichiers.
- [`type`](/docs/reference/files/types/fileinfo/type/) : retourne le type de cet objet.
- [`size`](/docs/reference/files/types/fileinfo/size/) : retourne sa taille facultative.
- [`last_modified`](/docs/reference/files/types/fileinfo/last_modified/) : retourne son horodatage de dernière modification.

## Exemple

Étant donné une valeur `FileInfo metadata` renvoyée par `info()`, vérifiez la taille facultative avant de l’utiliser :

```cpp
if (const auto &size = metadata.size())
{
    std::uint64_t bytes = *size;
}
```

La référence renvoyée emprunte la valeur facultative possédée par `metadata` ; ne la conservez pas au-delà de la durée de vie de cet objet. Voir [métadonnées](/docs/domains/files/metadata/).

## Code source

- [FileInfo.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/FileInfo.hpp#L126)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Métadonnées](/docs/domains/files/metadata/)
