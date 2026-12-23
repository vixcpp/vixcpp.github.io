# vix::process::ExitStatus

**En-tête :** `<vix/process/ExitStatus.hpp>` · **Espace de noms :** `vix::process`

Issue observée de l’enfant. Un code de sortie non nul est une issue, et non un échec de l’opération Process.

## Déclaration

Extrait de l’interface publique ; les corps des méthodes en ligne et le stockage privé de l’état sont omis.

```cpp
class ExitStatus
{
public:
    ExitStatus() = delete;
    ExitStatus(const ExitStatus &) noexcept = default;
    ExitStatus(ExitStatus &&) noexcept = default;
    ExitStatus &operator=(const ExitStatus &) noexcept = default;
    ExitStatus &operator=(ExitStatus &&) noexcept = default;

    [[nodiscard]] ExitKind kind() const noexcept;
    [[nodiscard]] std::optional<std::uint32_t> exit_code() const noexcept;
    [[nodiscard]] bool succeeded() const noexcept;
};
```

## Opérations publiques

| Déclaration | Contrat |
| --- | --- |
| [`ExitStatus() = delete`](#exitstatus-delete) | Produit par le fournisseur après observation. |
| [`ExitStatus(const ExitStatus &) noexcept = default`](#exitstatus-const-exitstatus-noexcept-default) | Copie l’état. |
| [`ExitStatus(ExitStatus &&) noexcept = default`](#exitstatus-exitstatus-noexcept-default) | Déplace l’état. |
| [`ExitStatus &operator=(const ExitStatus &) noexcept = default`](#exitstatus-operator-const-exitstatus-noexcept-default) | Copie l’état. |
| [`ExitStatus &operator=(ExitStatus &&) noexcept = default`](#exitstatus-operator-exitstatus-noexcept-default) | Déplace l’état. |
| [`ExitKind kind() const noexcept`](#exitkind-kind-const-noexcept) | Retourne `exited` ou `abnormal`. |
| [`std::optional<std::uint32_t> exit_code() const noexcept`](#std-optional-std-uint32-t-exit-code-const-noexcept) | Retourne un code uniquement lorsque le fournisseur rapporte un état `exited`. |
| [`bool succeeded() const noexcept`](#bool-succeeded-const-noexcept) | Vrai uniquement pour `exited` avec le code zéro. |


### `ExitStatus() = delete`

Produit par le fournisseur après observation.


### `ExitStatus(const ExitStatus &) noexcept = default`

Copie l’état.


### `ExitStatus(ExitStatus &&) noexcept = default`

Déplace l’état.

<span id="assignment"></span>

### `ExitStatus &operator=(const ExitStatus &) noexcept = default`

Copie l’état.


### `ExitStatus &operator=(ExitStatus &&) noexcept = default`

Déplace l’état.

<span id="kind"></span>

### `ExitKind kind() const noexcept`

Retourne `exited` ou `abnormal`.

<span id="exit-code"></span>

### `std::optional<std::uint32_t> exit_code() const noexcept`

Retourne un code uniquement lorsque le fournisseur rapporte un état `exited`.

<span id="succeeded"></span>

### `bool succeeded() const noexcept`

Vrai uniquement pour `exited` avec le code zéro.

## Propriété, échec et concurrence

`ExitStatus` est une valeur possédée, copiée depuis l’enregistrement d’observation du processus. Elle conserve l’issue observée après la destruction du handle `Process` ; elle ne possède ni ne contrôle l’enfant. Des valeurs d’état distinctes peuvent être lues indépendamment. Des lectures simultanées d’une même valeur stable ne la modifient pas ; affecter ou détruire cet objet C++ pendant un autre accès exige une coordination.

## Interprétation de l’issue

`kind()` vaut [`exited`](/docs/reference/process/enums/exitkind/) pour une sortie normale observée par le fournisseur, et `abnormal` pour une terminaison anormale observée. `exit_code()` n’est présent que pour l’état `exited`. `succeeded()` signifie `kind() == ExitKind::exited` avec un code zéro. Un code non nul reste une issue observée de l’enfant ; il ne constitue pas un échec de `wait()`. Sous POSIX, une terminaison par signal est anormale et le numéro du signal n’est pas exposé. Sous Windows, une terminaison forcée donne actuellement un état `exited` avec le code passé à `TerminateProcess`.

## Exemple

Pour un `ExitStatus status` retourné par une attente réussie :

```cpp
if (auto code = status.exit_code())
{
    // The child exited with *code; zero indicates success by convention.
}
else
{
    // The provider observed abnormal termination.
}
```

Vérifiez `succeeded()` si l’application considère le code de sortie zéro comme une réussite. L’absence de code n’est pas un échec de `wait()` ; voir [attente et issues](/docs/domains/process/waiting-and-outcomes/).

## Code source

- [ExitStatus.hpp: déclaration publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/ExitStatus.hpp#L254)
- [Fournisseur POSIX: Linux, macOS et Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Fournisseur Windows: handles de processus et configuration des flux](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Contrat conceptuel](/docs/domains/process/waiting-and-outcomes/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
