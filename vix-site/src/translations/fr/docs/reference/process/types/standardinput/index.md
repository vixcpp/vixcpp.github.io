# vix::process::StandardInput

**En-tête :** `<vix/process/Stdio.hpp>` · **Espace de noms :** `vix::process`

Politique d’entrée standard de l’enfant. Le mode choisi est indépendant de stdout et de stderr.

## Déclaration

Extrait de l’interface publique ; l’état privé de la politique est omis.

```cpp
class StandardInput
{
public:
    StandardInput() = delete;
    StandardInput(const StandardInput &) noexcept = default;
    StandardInput(StandardInput &&) noexcept = default;
    StandardInput &operator=(const StandardInput &) noexcept = default;
    StandardInput &operator=(StandardInput &&) noexcept = default;

    [[nodiscard]] static StandardInput inherit() noexcept;
    [[nodiscard]] static StandardInput null() noexcept;
    [[nodiscard]] static StandardInput pipe() noexcept;
    [[nodiscard]] static StandardInput from_file(vix::files::File &) noexcept;
};
```

## Opérations publiques

| Déclaration | Contrat |
| --- | --- |
| [`StandardInput() = delete`](#standardinput-delete) | Sélectionnez un mode. |
| [`StandardInput(const StandardInput &) noexcept = default`](#standardinput-const-standardinput-noexcept-default) | Copie la politique ; une politique de fichier conserve son pointeur `File` emprunté. |
| [`StandardInput(StandardInput &&) noexcept = default`](#standardinput-standardinput-noexcept-default) | Déplace la politique. |
| [`StandardInput &operator=(const StandardInput &) noexcept = default`](#standardinput-operator-const-standardinput-noexcept-default) | Copie la politique. |
| [`StandardInput &operator=(StandardInput &&) noexcept = default`](#standardinput-operator-standardinput-noexcept-default) | Déplace la politique. |
| [`static StandardInput inherit() noexcept`](#static-standardinput-inherit-noexcept) | Connecte le flux correspondant du parent. |
| [`static StandardInput null() noexcept`](#static-standardinput-null-noexcept) | Connecte une source nulle ; les lectures atteignent donc la fin de fichier. |
| [`static StandardInput pipe() noexcept`](#static-standardinput-pipe-noexcept) | Sélectionne un tube créé lors de `spawn()` ; le parent peut récupérer un écrivain `ChildInput`. |
| [`static StandardInput from_file(vix::files::File &) noexcept`](#static-standardinput-from-file-vix-files-file-noexcept) | Emprunte un `File` ouvert en lecture jusqu’à ce que `spawn()` duplique son handle natif. |


### `StandardInput() = delete`

Sélectionnez un mode.


### `StandardInput(const StandardInput &) noexcept = default`

Copie la politique ; une politique de fichier conserve son pointeur `File` emprunté.


### `StandardInput(StandardInput &&) noexcept = default`

Déplace la politique.

<span id="assignment"></span>

### `StandardInput &operator=(const StandardInput &) noexcept = default`

Copie la politique.


### `StandardInput &operator=(StandardInput &&) noexcept = default`

Déplace la politique.

<span id="inherit"></span>

### `static StandardInput inherit() noexcept`

Connecte le flux correspondant du parent.

<span id="null"></span>

### `static StandardInput null() noexcept`

Connecte une source nulle ; les lectures atteignent donc la fin de fichier.

<span id="pipe"></span>

### `static StandardInput pipe() noexcept`

Sélectionne un tube. Si `spawn()` réussit, l’enfant reçoit son extrémité de lecture et le `Process` retourné possède initialement l’écrivain du parent.

<span id="from-file"></span>

### `static StandardInput from_file(vix::files::File &) noexcept`

Emprunte un `File` ouvert en lecture jusqu’à ce que `spawn()` duplique son handle natif.

## Propriété, échec et concurrence

Cette valeur de configuration est copiable. Une politique de fichier emprunte [`vix::files::File`](/docs/reference/files/types/file/) jusqu’à la fin de `spawn()` et exige un accès en lecture ; Vix duplique un handle natif pour l’enfant lors du lancement. Ni la politique ni `pipe()` ne créent à elles seules un processus ou un tube. Des valeurs de politique distinctes peuvent être utilisées indépendamment ; coordonnez la modification ou la destruction d’une valeur C++ avec tout accès simultané.

## Propriété du fichier et du tube

`inherit()` choisit l’entrée standard du parent comme source de l’enfant. La préparation native peut dépendre de la présence de ce flux ; sous Windows, le fournisseur utilise le périphérique nul si un handle standard hérité est absent. `null()` fournit une fin de fichier. `pipe()` crée au lancement un lecteur pour l’enfant et un écrivain [`ChildInput`](/docs/reference/process/types/childinput/) transférable pour le parent. `from_file()` emprunte un `files::File` ouvert en lecture ou en lecture-écriture jusqu’à la duplication de son handle natif par `spawn()`. La politique ne transfère pas la propriété du fichier. Après un lancement réussi, l’enfant possède son flux préparé indépendamment de la valeur de politique. Un `File` fermé, déplacé ou doté d’un accès inadapté viole la précondition de lancement.

## Exemple

```cpp
spec.set_stdin(vix::process::StandardInput::pipe());
```

Ici, `spec` est un `vix::process::ProcessSpec`. Après la réussite de `spawn(spec)`, récupérez l’écrivain du parent avec `Process::take_stdin()`. Fermez-le lorsqu’il n’y a plus d’octets à envoyer ; voir [flux standards](/docs/domains/process/streams-and-pipes/).

## Code source

- [Stdio.hpp: déclaration publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Stdio.hpp#L84)
- [Fournisseur POSIX: Linux, macOS et Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Fournisseur Windows: handles de processus et configuration des flux](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)
- [Fournisseur WASI : lancement non pris en charge](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWasiUnsupported.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Contrat conceptuel](/docs/domains/process/streams-and-pipes/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
