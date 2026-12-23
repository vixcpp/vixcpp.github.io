# vix::process::ProcessId

**En-tête :** `<vix/process/ExitStatus.hpp>` · **Espace de noms :** `vix::process`

Identité opaque de processus destinée au diagnostic. Un PID natif peut être réutilisé et ne confère aucune propriété.

## Déclaration

Extrait de l’interface publique ; le stockage privé de l’identité et son constructeur interne sont omis.

```cpp
class ProcessId
{
public:
    ProcessId() = delete;
    ProcessId(const ProcessId &) noexcept = default;
    ProcessId(ProcessId &&) noexcept = default;
    ProcessId &operator=(const ProcessId &) noexcept = default;
    ProcessId &operator=(ProcessId &&) noexcept = default;

    [[nodiscard]] std::string display() const;

    friend bool operator==(ProcessId, ProcessId) noexcept = default;
};
```

## Opérations publiques

| Déclaration | Contrat |
| --- | --- |
| [`ProcessId() = delete`](#processid-delete) | Obtenez cette valeur par `Process::id()`. |
| [`ProcessId(const ProcessId &) noexcept = default`](#processid-const-processid-noexcept-default) | Copie l’identité. |
| [`ProcessId(ProcessId &&) noexcept = default`](#processid-processid-noexcept-default) | Déplace l’identité. |
| [`ProcessId &operator=(const ProcessId &) noexcept = default`](#processid-operator-const-processid-noexcept-default) | Copie l’identité. |
| [`ProcessId &operator=(ProcessId &&) noexcept = default`](#processid-operator-processid-noexcept-default) | Déplace l’identité. |
| [`std::string display() const`](#std-string-display-const) | Retourne un texte de diagnostic ; sa représentation n’est pas un format de sérialisation stable. |
| [`operator==(ProcessId, ProcessId) noexcept`](#operator-processid-processid-noexcept) | Compare la génération et l’identifiant natif ; ne vérifie pas si le processus est encore actif. |


### `ProcessId() = delete`

Obtenez cette valeur par `Process::id()`.


### `ProcessId(const ProcessId &) noexcept = default`

Copie l’identité.


### `ProcessId(ProcessId &&) noexcept = default`

Déplace l’identité.

<span id="assignment"></span>

### `ProcessId &operator=(const ProcessId &) noexcept = default`

Copie l’identité.


### `ProcessId &operator=(ProcessId &&) noexcept = default`

Déplace l’identité.

<span id="display"></span>

### `std::string display() const`

Retourne un texte de diagnostic ; sa représentation n’est pas un format de sérialisation stable.


### `operator==(ProcessId, ProcessId) noexcept`

Compare la génération et l’identifiant natif ; ne vérifie pas si le processus est encore actif.

## Propriété, échec et concurrence

`ProcessId` est une valeur possédée et copiable. Il ne maintient en vie ni le handle `Process` ni l’enfant. Des copies distinctes peuvent être utilisées indépendamment. Des lectures simultanées d’une valeur stable ne la modifient pas ; affecter ou détruire ce même objet C++ pendant un autre accès exige une coordination. `display()` alloue une chaîne de diagnostic et relève de la politique d’allocation de Vix.

## Identité et durée de vie

`Process::id()` retourne un `ProcessId` qui combine une génération Vix avec l’identifiant natif du processus. L’égalité compare ces deux composants. `display()` produit un texte de diagnostic, et non une clé de processus sérialisée stable ni un format portable de PID natif. Un processus peut quitter alors que son identifiant reste disponible chez le parent ; le système d’exploitation peut aussi réutiliser les identifiants. Un identifiant seul ne fournit ni handle de processus ni autorité pour attendre ou terminer un processus arbitraire du système.

## Exemple

Pour un `Process child` lancé avec succès, l’identifiant peut être copié à des fins de corrélation des diagnostics :

```cpp
vix::process::ProcessId first = child.id();
vix::process::ProcessId saved = first;
bool same_child = (first == saved);
std::string label = saved.display();
```

Ni `same_child` ni `label` ne prouvent que l’enfant s’exécute encore.

## Code source

- [ExitStatus.hpp: déclaration publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/ExitStatus.hpp#L70)
- [Fournisseur POSIX: Linux, macOS et Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Fournisseur Windows: handles de processus et configuration des flux](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Contrat conceptuel](/docs/domains/process/waiting-and-outcomes/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
