# vix::process::ProcessSpec

**En-tête :** `<vix/process/ProcessSpec.hpp>` · **Espace de noms :** `vix::process`

Configuration de lancement propriétaire des chaînes d’arguments et de la sélection d’environnement. Les politiques de flux associés à un fichier empruntent un [`File`](/docs/reference/files/types/file/) jusqu’à la fin de la préparation de l’enfant par `spawn()`.

## Déclaration

```cpp
class ProcessSpec
{
public:
    ProcessSpec() = delete;
    explicit ProcessSpec(Executable);
    ProcessSpec(const ProcessSpec&);
    ProcessSpec(ProcessSpec&&) noexcept;
    ProcessSpec& operator=(const ProcessSpec&);
    ProcessSpec& operator=(ProcessSpec&&) noexcept;
    ~ProcessSpec();

    [[nodiscard]] vix::Result<void> add_argument(std::string_view);
    void set_environment(Environment);
    [[nodiscard]] vix::Result<void> set_working_directory(vix::files::Path);
    void set_stdin(StandardInput);
    void set_stdout(StandardOutput);
    void set_stderr(StandardError);

private:
    // Owning configuration state and implementation access omitted from this excerpt.
};
```

## Opérations publiques

| Déclaration | Contrat |
| --- | --- |
| [`ProcessSpec() = delete`](#processspec-delete) | Un exécutable est nécessaire. |
| [`explicit ProcessSpec(Executable)`](#explicit-processspec-executable) | Commence avec l’environnement et les flux hérités, sans argument ni répertoire explicite. |
| [`ProcessSpec(const ProcessSpec &)`](#processspec-const-processspec) | Copie la configuration ; les politiques de flux associés à un fichier empruntent toujours le `File` original. |
| [`ProcessSpec(ProcessSpec &&) noexcept`](#processspec-processspec-noexcept) | Déplace la configuration. |
| [`ProcessSpec &operator=(const ProcessSpec &)`](#processspec-operator-const-processspec) | Copie la configuration. |
| [`ProcessSpec &operator=(ProcessSpec &&) noexcept`](#processspec-operator-processspec-noexcept) | Déplace la configuration. |
| [`~ProcessSpec()`](#processspec) | Libère la configuration ; n’arrête pas l’enfant. |
| [`vix::Result<void> add_argument(std::string_view)`](#vix-result-void-add-argument-std-string-view) | Copie un argument UTF-8 ; une chaîne vide est autorisée, tandis qu’un NUL intégré ou un UTF-8 invalide est rejeté. |
| [`void set_environment(Environment)`](#void-set-environment-environment) | Remplace la sélection de l’environnement enfant. |
| [`vix::Result<void> set_working_directory(vix::files::Path)`](#vix-result-void-set-working-directory-vix-files-path) | Conserve un répertoire non vide ; `spawn()` vérifie son accessibilité. Le répertoire du parent reste inchangé. |
| [`void set_stdin(StandardInput)`](#void-set-stdin-standardinput) | Sélectionne le stdin de l’enfant. |
| [`void set_stdout(StandardOutput)`](#void-set-stdout-standardoutput) | Sélectionne le stdout de l’enfant. |
| [`void set_stderr(StandardError)`](#void-set-stderr-standarderror) | Sélectionne le stderr de l’enfant. |


### `ProcessSpec() = delete`

Un exécutable est nécessaire.


### `explicit ProcessSpec(Executable)`

Commence avec l’environnement et les flux hérités, sans argument ni répertoire explicite.


### `ProcessSpec(const ProcessSpec &)`

Copie la configuration ; les politiques de flux associés à un fichier empruntent toujours le `File` original.


### `ProcessSpec(ProcessSpec &&) noexcept`

Déplace la configuration.

<span id="assignment"></span>

### `ProcessSpec &operator=(const ProcessSpec &)`

Copie la configuration.


### `ProcessSpec &operator=(ProcessSpec &&) noexcept`

Déplace la configuration.

<span id="destructor-processspec"></span>

### `~ProcessSpec()`

Libère la configuration ; n’arrête pas l’enfant.

<span id="add-argument"></span>

### `vix::Result<void> add_argument(std::string_view)`

Copie un argument UTF-8 ; une chaîne vide est autorisée, tandis qu’un NUL intégré ou un UTF-8 invalide est rejeté.

<span id="set-environment"></span>

### `void set_environment(Environment)`

Remplace la sélection de l’environnement enfant.

<span id="set-working-directory"></span>

### `vix::Result<void> set_working_directory(vix::files::Path)`

Conserve un répertoire non vide ; `spawn()` vérifie son accessibilité. Le répertoire du parent reste inchangé.

<span id="set-stdin"></span>

### `void set_stdin(StandardInput)`

Sélectionne le stdin de l’enfant.

<span id="set-stdout"></span>

### `void set_stdout(StandardOutput)`

Sélectionne le stdout de l’enfant.

<span id="set-stderr"></span>

### `void set_stderr(StandardError)`

Sélectionne le stderr de l’enfant.

## Propriété, échec et concurrence

La configuration possède ses copies des arguments et des valeurs d’environnement. Les politiques de flux associés à un fichier empruntent les objets fichier jusqu’à la fin de `spawn()`. La copie construit une configuration modifiable indépendante, mais les pointeurs de fichiers empruntés désignent toujours les mêmes fichiers. Des copies distinctes peuvent être configurées indépendamment. Copier ou modifier la même spécification pendant un autre accès exige une synchronisation par l’appelant. La validation peut échouer avant le lancement ; `spawn()` peut échouer pendant la préparation ou la création natives ; un enfant lancé avec succès peut ensuite quitter avec un échec. Ces issues sont distinctes.

## Durée de vie de la configuration

La construction exige un [`Executable`](/docs/reference/process/types/executable/) ; par défaut, l’environnement et les flux standards sont hérités. Chaque appel à `add_argument()` ajoute une chaîne UTF-8 copiée dans l’ordre, y compris une chaîne vide si elle est demandée. Un NUL intégré ou un UTF-8 invalide produit [`invalid_argument`](/docs/reference/process/errors/invalid_argument/) ; l’API n’effectue aucune analyse de commande shell. `set_working_directory()` conserve un [`files::Path`](/docs/reference/files/types/path/) non vide ; le fournisseur vérifie l’accès au répertoire lors de `spawn()`. Le répertoire de travail du parent n’est pas modifié.

Chaque méthode de configuration de flux remplace uniquement la politique de ce flux. Une politique `from_file()` ou `to_file()` conserve un pointeur `files::File` emprunté, y compris lorsque la spécification est copiée. Le `File` doit rester vivant, ouvert et doté des accès adaptés jusqu’à la duplication de son handle natif par `spawn()`. Les méthodes de configuration ne valident pas le fichier futur et n’allouent pas de tube. Le parent et l’enfant ne possèdent leurs extrémités respectives qu’après un lancement réussi.

La spécification est un objet C++ modifiable : modifier ou copier simultanément la même instance exige une synchronisation par l’appelant. Après que `spawn()` a consommé une copie de la spécification, une autre copie conservée peut être réutilisée sous réserve de ses propres exigences d’emprunt de fichiers. Les échecs d’allocation suivent la politique d’allocation de Vix Standard ; les indications `noexcept` ci-dessus s’appliquent uniquement aux opérations marquées.

## Exemple

Pour un `Executable` retourné par l’une de ses fabriques, cette configuration transmet deux arguments distincts et demande un tube pour le stdout de l’enfant. L’exécutable est sélectionné, mais sa résolution a lieu ultérieurement dans `spawn()` :

```cpp
vix::process::ProcessSpec spec(std::move(executable));

auto first = spec.add_argument("--format");
auto second = spec.add_argument("plain text");

if (!first || !second)
{
    // Handle argument validation before calling spawn().
}

spec.set_stdout(vix::process::StandardOutput::pipe());
```

`"plain text"` reste un argument unique. Voir [création d’un processus](/docs/domains/process/getting-started/) pour un exemple de lancement complet.

## Code source

- [ProcessSpec.hpp: déclaration publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/ProcessSpec.hpp#L133)
- [Fournisseur POSIX: Linux, macOS et Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Fournisseur Windows: handles de processus et configuration des flux](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)
- [Fournisseur WASI : lancement non pris en charge](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWasiUnsupported.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Contrat conceptuel](/docs/domains/process/getting-started/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
