# vix::process::Executable

**En-tête :** `<vix/process/Executable.hpp>` · **Espace de noms :** `vix::process`

Sélection d’exécutable possédée et réutilisable. Elle ne lance ni n’inspecte le programme.

## Déclaration

Extrait de l’interface publique ; l’état privé de configuration est omis.

```cpp
class Executable
{
public:
    Executable() = delete;
    Executable(const Executable &);
    Executable(Executable &&) noexcept;
    Executable &operator=(const Executable &);
    Executable &operator=(Executable &&) noexcept;
    ~Executable();

    [[nodiscard]] static vix::Result<Executable> path(vix::files::Path);
    [[nodiscard]] static vix::Result<Executable> search_path(
        std::string_view);
};
```

## Opérations publiques

| Déclaration | Contrat |
| --- | --- |
| [`Executable() = delete`](#executable-delete) | Aucune sélection de programme par défaut n’existe. |
| [`Executable(const Executable &)`](#executable-const-executable) | Copie la sélection immuable. |
| [`Executable(Executable &&) noexcept`](#executable-executable-noexcept) | Déplace la sélection. |
| [`Executable &operator=(const Executable &)`](#executable-operator-const-executable) | Copie la sélection. |
| [`Executable &operator=(Executable &&) noexcept`](#executable-operator-executable-noexcept) | Déplace la sélection. |
| [`~Executable()`](#executable) | Libère la configuration ; ne modifie pas l’enfant. |
| [`static vix::Result<Executable> path(vix::files::Path)`](#static-vix-result-executable-path-vix-files-path) | Accepte un chemin non vide ; `spawn()` vérifie l’existence et l’exécution. |
| [`static vix::Result<Executable> search_path(std::string_view)`](#static-vix-result-executable-search-path-std-string-view) | Accepte un nom de base UTF-8 sans séparateur ni NUL ; `spawn()` consulte le `PATH` effectif de l’enfant. |


### `Executable() = delete`

Aucune sélection de programme par défaut n’existe.


### `Executable(const Executable &)`

Copie la sélection immuable.


### `Executable(Executable &&) noexcept`

Déplace la sélection.

<span id="assignment"></span>

### `Executable &operator=(const Executable &)`

Copie la sélection.


### `Executable &operator=(Executable &&) noexcept`

Déplace la sélection.

<span id="destructor-executable"></span>

### `~Executable()`

Libère la configuration ; ne modifie pas l’enfant.

<span id="path"></span>

### `static vix::Result<Executable> path(vix::files::Path)`

Accepte un chemin non vide ; `spawn()` vérifie l’existence et l’exécution.

<span id="search-path"></span>

### `static vix::Result<Executable> search_path(std::string_view)`

Accepte un nom de base UTF-8 sans séparateur ni NUL ; `spawn()` consulte le `PATH` effectif de l’enfant.

## Propriété, échec et concurrence

La sélection possède son chemin ou son nom de recherche et peut être copiée ou déplacée. La vue de chaîne passée à `search_path()` est copiée pendant l’appel. Des valeurs distinctes peuvent être utilisées indépendamment. Des accès `const` simultanés à une valeur stable ne changent pas sa sélection ; affecter ou détruire cet objet C++ pendant son utilisation exige une coordination. Une sélection valide ne garantit ni que le programme externe peut être exécuté ni que l’enfant réussira.

## Limite de la résolution

`path()` accepte un [`files::Path`](/docs/reference/files/types/path/) non vide, absolu ou relatif, sans accès au système de fichiers. `search_path()` vérifie que le nom de base est non vide, en UTF-8 valide, sans NUL ni séparateur de répertoire. Les deux méthodes produisent des sélections copiables sans lancer de processus. La résolution s’effectue dans `spawn()` avec l’environnement et le répertoire de travail effectifs de l’enfant. Une fabrique réussie ne peut donc pas prouver qu’un fichier existe, qu’il est exécutable, que son format est utilisable ou que ses bibliothèques d’exécution peuvent être chargées. Une sélection invalide retourne [`invalid_argument`](/docs/reference/process/errors/invalid_argument/).

Sous POSIX, `search_path()` consulte le `PATH` de l’enfant, puis appelle `execve` avec le chemin sélectionné. Sous Windows, la recherche consulte le `PATH` et le `PATHEXT` de l’enfant avant `CreateProcessW` ; les règles Windows relatives aux extensions d’exécutables et à l’analyse des arguments s’appliquent. Un nom trouvé dans un répertoire de recherche modifiable peut désigner un autre fichier avant l’exécution ; choisissez un chemin absolu fiable lorsque l’identité de l’exécutable compte. Les erreurs de résolution native figurent dans le résultat de `spawn()`.

Le fournisseur POSIX actuel présente une limite lorsque le répertoire de travail configuré et une entrée de `PATH` sont tous deux relatifs : le lancement peut rapporter `executable_not_found` pour un candidat existant. Un répertoire de travail absolu ou un chemin d’exécutable absolu évite cette combinaison.

## Exemple

```cpp
auto selected = vix::process::Executable::search_path("example-tool");
if (!selected)
{
    // The name failed validation; no search was performed yet.
}
```

Vérifiez `selected` avant de construire `ProcessSpec`. Cela valide la syntaxe de la sélection ; la recherche dans le `PATH` effectif de l’enfant se fait lors du lancement. Voir [exécutables et arguments](/docs/domains/process/executables-and-arguments/).

## Code source

- [Executable.hpp: déclaration publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Executable.hpp#L105)
- [Fournisseur POSIX: Linux, macOS et Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Fournisseur Windows: handles de processus et configuration des flux](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)
- [Fournisseur WASI : validation de la sélection ; lancement natif indisponible](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWasiUnsupported.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Contrat conceptuel](/docs/domains/process/executables-and-arguments/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
