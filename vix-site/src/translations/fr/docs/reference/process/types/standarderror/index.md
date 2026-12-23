# vix::process::StandardError

**En-tête :** `<vix/process/Stdio.hpp>` · **Espace de noms :** `vix::process`

Politique de sortie d’erreur standard de l’enfant. Elle peut être indépendante ou fusionnée dans stdout.

## Déclaration

Extrait de l’interface publique ; l’état privé de la politique est omis.

```cpp
class StandardError
{
public:
    StandardError() = delete;
    StandardError(const StandardError &) noexcept = default;
    StandardError(StandardError &&) noexcept = default;
    StandardError &operator=(const StandardError &) noexcept = default;
    StandardError &operator=(StandardError &&) noexcept = default;

    [[nodiscard]] static StandardError inherit() noexcept;
    [[nodiscard]] static StandardError null() noexcept;
    [[nodiscard]] static StandardError pipe() noexcept;
    [[nodiscard]] static StandardError to_file(vix::files::File &) noexcept;
    [[nodiscard]] static StandardError merge_with_stdout() noexcept;
};
```

## Opérations publiques

| Déclaration | Contrat |
| --- | --- |
| [`StandardError() = delete`](#standarderror-delete) | Sélectionnez un mode. |
| [`StandardError(const StandardError &) noexcept = default`](#standarderror-const-standarderror-noexcept-default) | Copie la politique ; celle associée à un fichier conserve un pointeur `File` emprunté. |
| [`StandardError(StandardError &&) noexcept = default`](#standarderror-standarderror-noexcept-default) | Déplace la politique. |
| [`StandardError &operator=(const StandardError &) noexcept = default`](#standarderror-operator-const-standarderror-noexcept-default) | Copie la politique. |
| [`StandardError &operator=(StandardError &&) noexcept = default`](#standarderror-operator-standarderror-noexcept-default) | Déplace la politique. |
| [`static StandardError inherit() noexcept`](#static-standarderror-inherit-noexcept) | Connecte le flux correspondant du parent. |
| [`static StandardError null() noexcept`](#static-standarderror-null-noexcept) | Ignore les octets. |
| [`static StandardError pipe() noexcept`](#static-standarderror-pipe-noexcept) | Sélectionne un tube distinct créé lors de `spawn()` ; le parent peut récupérer son lecteur. |
| [`static StandardError to_file(vix::files::File &) noexcept`](#static-standarderror-to-file-vix-files-file-noexcept) | Emprunte un `File` ouvert en écriture jusqu’à ce que `spawn()` duplique son handle natif. |
| [`static StandardError merge_with_stdout() noexcept`](#static-standarderror-merge-with-stdout-noexcept) | Dirige stderr vers la destination stdout configurée ; seul stdout possède un lecteur de tube quand stdout utilise un tube. |


### `StandardError() = delete`

Sélectionnez un mode.


### `StandardError(const StandardError &) noexcept = default`

Copie la politique ; celle associée à un fichier conserve un pointeur `File` emprunté.


### `StandardError(StandardError &&) noexcept = default`

Déplace la politique.

<span id="assignment"></span>

### `StandardError &operator=(const StandardError &) noexcept = default`

Copie la politique.


### `StandardError &operator=(StandardError &&) noexcept = default`

Déplace la politique.

<span id="inherit"></span>

### `static StandardError inherit() noexcept`

Connecte le flux correspondant du parent.

<span id="null"></span>

### `static StandardError null() noexcept`

Ignore les octets.

<span id="pipe"></span>

### `static StandardError pipe() noexcept`

Sélectionne un tube distinct. Si `spawn()` réussit, l’enfant reçoit son extrémité d’écriture et le `Process` retourné possède initialement le lecteur du parent.

<span id="to-file"></span>

### `static StandardError to_file(vix::files::File &) noexcept`

Emprunte un `File` ouvert en écriture jusqu’à ce que `spawn()` duplique son handle natif.

<span id="merge-with-stdout"></span>

### `static StandardError merge_with_stdout() noexcept`

Dirige stderr vers la destination stdout configurée ; seul stdout possède un lecteur de tube quand stdout utilise un tube.

## Propriété, échec et concurrence

Cette valeur de configuration est copiable. Une politique de fichier emprunte [`vix::files::File`](/docs/reference/files/types/file/) jusqu’à la fin de `spawn()` et exige un accès en écriture ; Vix duplique un handle natif pour l’enfant lors du lancement. Ni la politique ni `pipe()` ne créent à elles seules un processus ou un tube. Des valeurs de politique distinctes peuvent être utilisées indépendamment ; coordonnez la modification ou la destruction d’une valeur C++ avec tout accès simultané.

## Sorties distinctes et fusionnées

`inherit()`, `null()`, `pipe()` et `to_file()` configurent stderr indépendamment de stdout. Sous Windows, le fournisseur utilise le périphérique nul si un handle standard hérité est absent. `merge_with_stdout()` dirige au contraire le stderr de l’enfant vers la destination stdout configurée ; aucun lecteur stderr distinct n’est alors disponible. Le parent ne peut ensuite plus déterminer de quel flux provient chaque octet, et l’entrelacement des écritures des deux flux ne garantit pas l’ordre des messages. `to_file()` emprunte pendant `spawn()` un `files::File` ouvert en écriture ou en lecture-écriture sans l’ouvrir ni le tronquer. Un `File` fermé ou incompatible viole la précondition de lancement.

## Exemple

```cpp
spec.set_stdout(vix::process::StandardOutput::pipe());
spec.set_stderr(vix::process::StandardError::merge_with_stdout());
```

Ici, `spec` est un `vix::process::ProcessSpec`. Après la réussite de `spawn(spec)`, `Process::take_stdout()` récupère l’unique lecteur combiné du parent ; `take_stderr()` ne peut pas récupérer d’extrémité distincte. La sortie de l’enfant ne devient pas pour autant un diagnostic du Toolchain Vix ; voir [flux standards](/docs/domains/process/streams-and-pipes/).

## Code source

- [Stdio.hpp: déclaration publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Stdio.hpp#L450)
- [Fournisseur POSIX: Linux, macOS et Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Fournisseur Windows: handles de processus et configuration des flux](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)
- [Fournisseur WASI : lancement non pris en charge](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWasiUnsupported.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Contrat conceptuel](/docs/domains/process/streams-and-pipes/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
