# vix::files::File

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [File](/docs/reference/files/types/file/)

Déclaré dans `<vix/files/File.hpp>`

```cpp
class File
{
public:
    File() = delete;

    File(const File&) = delete;

    File& operator=(const File&) = delete;

    File(File&&) noexcept;

    File& operator=(File&&) = delete;

    ~File();

    [[nodiscard]] bool is_open() const noexcept;
    [[nodiscard]] FileAccess access() const noexcept;
    [[nodiscard]] OpenDisposition disposition() const noexcept;
    [[nodiscard]] vix::Result<std::size_t> read_some(std::span<std::byte> buffer);
    [[nodiscard]] vix::Result<std::size_t> write_some(std::span<const std::byte> buffer);
    [[nodiscard]] vix::Result<std::uint64_t> seek(std::int64_t offset, SeekOrigin origin);
    [[nodiscard]] vix::Result<std::uint64_t> tell() const;
    [[nodiscard]] vix::Result<void> flush();
    [[nodiscard]] vix::Result<void> close();

private:
    // Native descriptor and implementation access omitted from this excerpt.
};
```

Fournit un accès contrôlé à un fichier ouvert.

`File` représente un fichier ordinaire ouvert et possède son descripteur de fichier du système d’exploitation.

Il permet :

- La lecture et l’écriture d’octets.

- Le déplacement de la position courante dans le fichier.

- La consultation de la position courante.

- La synchronisation des données écrites.

- La fermeture explicite du fichier.

Créez un `File` avec [`vix::files::open()`](/docs/reference/files/functions/open/) et une valeur [`OpenOptions`](/docs/reference/files/types/openoptions/) appropriée.

**Propriété.** `File` possède exclusivement son descripteur natif.

Un `File` ne peut pas être copié, mais peut être construit par déplacement. Ce déplacement transfère la propriété au nouveau `File`.

Le destructeur libère un descripteur encore ouvert.

**Lecture et écriture.** `read_some()` et `write_some()` peuvent traiter moins d’octets que demandé.

L’application doit examiner le nombre d’octets renvoyé et répéter les opérations si nécessaire.

**Gestion des erreurs.** Les échecs attendus du système de fichiers sont renvoyés au moyen de [`vix::Result<T>`](/docs/standard/results-errors/).

Accéder à un fichier fermé ou effectuer une opération incompatible avec son mode d’accès viole le contrat de `File` et termine le processus.

**Durée de vie de la ressource.** Utilisez `close()` lorsque les erreurs de fermeture doivent être observées.

Le destructeur libère également un descripteur ouvert, mais ne signale pas les erreurs de fermeture.

Les opérations sur les fichiers suivent le comportement et les erreurs du système de fichiers de la plateforme sous-jacente.

**Sécurité des threads.** L’interface publique ne définit aucun contrat pour des opérations qui se chevauchent sur une même instance `File`. Coordonnez lectures, écritures, changements de position, synchronisation, fermeture, déplacement et destruction. `is_open()`, `access()` et `disposition()` ne rendent pas sûres les modifications concurrentes. Des objets `File` distincts peuvent néanmoins désigner le même fichier sous-jacent ; leur état nécessite alors une coordination par l’application.


## Membres publics

- [`File`](/docs/reference/files/types/file/constructor/): La construction par défaut n’est pas prise en charge.
- [`operator=`](/docs/reference/files/types/file/assignment/): L’affectation par copie n’est pas prise en charge.
- [`~File`](/docs/reference/files/types/file/destructor/): Détruit le `File` et libère son descripteur.
- [`is_open`](/docs/reference/files/types/file/is_open/): Vérifie si le fichier est ouvert.
- [`access`](/docs/reference/files/types/file/access/): Renvoie le mode d’accès configuré pour le fichier.
- [`disposition`](/docs/reference/files/types/file/disposition/): Renvoie la disposition d’ouverture du fichier.
- [`read_some`](/docs/reference/files/types/file/read_some/): Lit des octets à partir de la position courante du fichier.
- [`write_some`](/docs/reference/files/types/file/write_some/): Écrit des octets à la position courante du fichier.
- [`seek`](/docs/reference/files/types/file/seek/): Modifie la position courante du fichier.
- [`tell`](/docs/reference/files/types/file/tell/): Renvoie la position courante du fichier.
- [`flush`](/docs/reference/files/types/file/flush/): Demande la synchronisation des données écrites dans le fichier.
- [`close`](/docs/reference/files/types/file/close/): Ferme le fichier et libère son descripteur.

## Exemple

Étant donné un `File` ouvert en lecture, examinez le nombre d’octets effectivement transférés :

```cpp
std::array<std::byte, 256> buffer{};
auto read = file.read_some(buffer);

if (read)
{
    const auto count = read.value();
    // Process only buffer[0] through buffer[count - 1].
}
```

Voir [lecture des fichiers](/docs/domains/files/reading-files/) pour un programme complet et le traitement de la fin du fichier.

## Code source

- [File.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/File.hpp#L123)
- [FilesPosix.cpp : opérations sur les fichiers sous POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L238)
- [FilesWindows.cpp : opérations sur les fichiers sous Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L276)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Propriété des ressources](/docs/domains/files/resource-ownership/)
