# vix::process::StandardOutput

**En-tête :** `<vix/process/Stdio.hpp>` · **Espace de noms :** `vix::process`

Politique de sortie standard de l’enfant.

## Déclaration

Extrait de l’interface publique ; l’état privé de la politique est omis.

```cpp
class StandardOutput
{
public:
    StandardOutput() = delete;
    StandardOutput(const StandardOutput &) noexcept = default;
    StandardOutput(StandardOutput &&) noexcept = default;
    StandardOutput &operator=(const StandardOutput &) noexcept = default;
    StandardOutput &operator=(StandardOutput &&) noexcept = default;

    [[nodiscard]] static StandardOutput inherit() noexcept;
    [[nodiscard]] static StandardOutput null() noexcept;
    [[nodiscard]] static StandardOutput pipe() noexcept;
    [[nodiscard]] static StandardOutput to_file(vix::files::File &) noexcept;
};
```

## Opérations publiques

| Déclaration | Contrat |
| --- | --- |
| [`StandardOutput() = delete`](#standardoutput-delete) | Sélectionnez un mode. |
| [`StandardOutput(const StandardOutput &) noexcept = default`](#standardoutput-const-standardoutput-noexcept-default) | Copie la politique ; celle associée à un fichier conserve un pointeur `File` emprunté. |
| [`StandardOutput(StandardOutput &&) noexcept = default`](#standardoutput-standardoutput-noexcept-default) | Déplace la politique. |
| [`StandardOutput &operator=(const StandardOutput &) noexcept = default`](#standardoutput-operator-const-standardoutput-noexcept-default) | Copie la politique. |
| [`StandardOutput &operator=(StandardOutput &&) noexcept = default`](#standardoutput-operator-standardoutput-noexcept-default) | Déplace la politique. |
| [`static StandardOutput inherit() noexcept`](#static-standardoutput-inherit-noexcept) | Connecte le flux correspondant du parent. |
| [`static StandardOutput null() noexcept`](#static-standardoutput-null-noexcept) | Ignore les octets. |
| [`static StandardOutput pipe() noexcept`](#static-standardoutput-pipe-noexcept) | Sélectionne un tube créé lors de `spawn()` ; le parent peut récupérer un lecteur `ChildOutput`. |
| [`static StandardOutput to_file(vix::files::File &) noexcept`](#static-standardoutput-to-file-vix-files-file-noexcept) | Emprunte un `File` ouvert en écriture jusqu’à la duplication de son handle natif par `spawn()` ; ne le tronque pas. |


### `StandardOutput() = delete`

Sélectionnez un mode.


### `StandardOutput(const StandardOutput &) noexcept = default`

Copie la politique ; celle associée à un fichier conserve un pointeur `File` emprunté.


### `StandardOutput(StandardOutput &&) noexcept = default`

Déplace la politique.

<span id="assignment"></span>

### `StandardOutput &operator=(const StandardOutput &) noexcept = default`

Copie la politique.


### `StandardOutput &operator=(StandardOutput &&) noexcept = default`

Déplace la politique.

<span id="inherit"></span>

### `static StandardOutput inherit() noexcept`

Connecte le flux correspondant du parent.

<span id="null"></span>

### `static StandardOutput null() noexcept`

Ignore les octets.

<span id="pipe"></span>

### `static StandardOutput pipe() noexcept`

Sélectionne un tube. Si `spawn()` réussit, l’enfant reçoit son extrémité d’écriture et le `Process` retourné possède initialement le lecteur du parent.

<span id="to-file"></span>

### `static StandardOutput to_file(vix::files::File &) noexcept`

Emprunte un `File` ouvert en écriture jusqu’à la duplication de son handle natif par `spawn()` ; ne le tronque pas.

## Propriété, échec et concurrence

Cette valeur de configuration est copiable. Une politique de fichier emprunte [`vix::files::File`](/docs/reference/files/types/file/) jusqu’à la fin de `spawn()` et exige un accès en écriture ; Vix duplique un handle natif pour l’enfant lors du lancement. Ni la politique ni `pipe()` ne créent à elles seules un processus ou un tube. Des valeurs de politique distinctes peuvent être utilisées indépendamment ; coordonnez la modification ou la destruction d’une valeur C++ avec tout accès simultané.

## Propriété du fichier et du tube

`inherit()` choisit la sortie standard du parent comme destination de l’enfant. Sous Windows, le fournisseur utilise le périphérique nul si un handle standard hérité est absent. `null()` ignore la sortie. `pipe()` crée au lancement un écrivain pour l’enfant et un lecteur [`ChildOutput`](/docs/reference/process/types/childoutput/) transférable pour le parent. `to_file()` emprunte un `files::File` ouvert en écriture ou en lecture-écriture jusqu’à la duplication de son handle natif par `spawn()`. Il ne l’ouvre, ne le crée, ne le tronque et n’en prend pas la propriété. Les positions et l’utilisation simultanée suivent la ressource de fichier native sous-jacente. Un `File` fermé, déplacé ou doté d’un accès inadapté viole la précondition de lancement.

## Exemple

```cpp
spec.set_stdout(vix::process::StandardOutput::pipe());
```

Ici, `spec` est un `vix::process::ProcessSpec`. Après la réussite de `spawn(spec)`, récupérez le lecteur du parent avec `Process::take_stdout()`. Lisez-le pendant l’exécution de l’enfant afin d’éviter la contre-pression du tube ; voir [flux standards](/docs/domains/process/streams-and-pipes/).

## Code source

- [Stdio.hpp: déclaration publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Stdio.hpp#L272)
- [Fournisseur POSIX: Linux, macOS et Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Fournisseur Windows: handles de processus et configuration des flux](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)
- [Fournisseur WASI : lancement non pris en charge](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWasiUnsupported.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Contrat conceptuel](/docs/domains/process/streams-and-pipes/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
