# vix::process::Environment

**En-tête :** `<vix/process/Environment.hpp>` · **Espace de noms :** `vix::process`

Configuration immuable de l’environnement enfant. Les noms sont sensibles à la casse sous POSIX ; leur correspondance ne l’est pas sous Windows.

## Déclaration

Extrait de l’interface publique ; l’état privé de configuration est omis.

```cpp
class Environment
{
public:
    Environment() = delete;
    Environment(const Environment &);
    Environment(Environment &&) noexcept;
    Environment &operator=(const Environment &);
    Environment &operator=(Environment &&) noexcept;
    ~Environment();

    [[nodiscard]] static Environment inherit() noexcept;
    [[nodiscard]] static Environment empty() noexcept;
    [[nodiscard]] vix::Result<Environment> with(
        std::string_view name, std::string_view value) const;
    [[nodiscard]] vix::Result<Environment> without(
        std::string_view name) const;
};
```

## Opérations publiques

| Déclaration | Contrat |
| --- | --- |
| [`Environment() = delete`](#environment-delete) | Utilisez une fabrique nommée. |
| [`Environment(const Environment &)`](#environment-const-environment) | Partage la configuration immuable. |
| [`Environment(Environment &&) noexcept`](#environment-environment-noexcept) | Déplace la configuration. |
| [`Environment &operator=(const Environment &)`](#environment-operator-const-environment) | Copie la configuration. |
| [`Environment &operator=(Environment &&) noexcept`](#environment-operator-environment-noexcept) | Déplace la configuration. |
| [`~Environment()`](#environment) | Libère la configuration sans modifier le parent ni un enfant en cours d’exécution. |
| [`static Environment inherit() noexcept`](#static-environment-inherit-noexcept) | Sélectionne les variables du parent, capturées lors de la préparation de l’enfant par `spawn()`. |
| [`static Environment empty() noexcept`](#static-environment-empty-noexcept) | Commence sans variable héritée, y compris `PATH`. |
| [`vix::Result<Environment> with(std::string_view name, std::string_view value) const`](#vix-result-environment-with-std-string-view-name-std-string-view-value-const) | Retourne une nouvelle configuration avec une valeur. Rejette les noms vides, le UTF-8 invalide, NUL ou `=` dans les noms ; les valeurs peuvent être vides. |
| [`vix::Result<Environment> without(std::string_view name) const`](#vix-result-environment-without-std-string-view-name-const) | Retourne une nouvelle configuration qui supprime une variable. La validation du nom est identique à celle de `with()`. |


### `Environment() = delete`

Utilisez une fabrique nommée.


### `Environment(const Environment &)`

Partage la configuration immuable.


### `Environment(Environment &&) noexcept`

Déplace la configuration.

<span id="assignment"></span>

### `Environment &operator=(const Environment &)`

Copie la configuration.


### `Environment &operator=(Environment &&) noexcept`

Déplace la configuration.

<span id="destructor-environment"></span>

### `~Environment()`

Libère la configuration sans modifier le parent ni un enfant en cours d’exécution.

<span id="inherit"></span>

### `static Environment inherit() noexcept`

Sélectionne les variables du parent. Leur copie est réalisée lors de la préparation de l’enfant par `spawn()` ; une modification de l’environnement du parent entre la configuration et le lancement peut donc changer les variables héritées.

<span id="empty"></span>

### `static Environment empty() noexcept`

Commence sans variable héritée, y compris `PATH`.

<span id="with"></span>

### `vix::Result<Environment> with(std::string_view name, std::string_view value) const`

Retourne une nouvelle configuration avec une valeur. Rejette les noms vides, le UTF-8 invalide, NUL ou `=` dans les noms ; les valeurs peuvent être vides.

<span id="without"></span>

### `vix::Result<Environment> without(std::string_view name) const`

Retourne une nouvelle configuration qui supprime une variable. La validation du nom est identique à celle de `with()`.

## Propriété, échec et concurrence

Des copies peuvent partager l’état de configuration immuable. `with()` et `without()` créent un état modifié indépendant sans changer la valeur d’origine. Des valeurs distinctes peuvent être utilisées indépendamment ; des accès `const` simultanés à une valeur stable ne modifient pas son état. Affecter ou détruire le même objet C++ pendant qu’un autre thread y accède exige une coordination externe. L’état possède ses chaînes : les vues de chaînes fournies doivent rester valides uniquement pendant l’appel.

## Héritage et modifications

`inherit()` sélectionne l’environnement du parent, capturé pendant la préparation de `spawn()`, puis applique les modifications de `with()` et `without()`. `empty()` commence sans variable, y compris sans `PATH` hérité. Ces deux fabriques retournent des valeurs de configuration, et non une copie de l’environnement d’un enfant en cours d’exécution. `with()` et `without()` retournent de nouvelles valeurs sans modifier l’original. Les noms doivent être en UTF-8, non vides et sans NUL ni `=` ; les valeurs doivent être en UTF-8 et sans NUL, mais peuvent être vides. Une entrée invalide retourne [`invalid_environment`](/docs/reference/process/errors/invalid_environment/).

Sous POSIX, la correspondance des noms tient compte de la casse. Sous Windows, elle l’ignore dans le bloc d’environnement Unicode construit. Une modification concerne seulement le futur enfant ; elle ne change ni l’environnement du parent ni celui d’un enfant déjà actif. L’héritage de l’environnement peut transmettre des identifiants ou d’autres valeurs sensibles à un programme externe ; envisagez `empty()` avec des valeurs explicites pour établir un environnement enfant minimal et fiable.

## Exemple

```cpp
vix::process::Environment base = vix::process::Environment::empty();
auto configured = base.with("MODE", "sample");
if (!configured)
{
    // Inspect configured.error(); base is unchanged.
}
```

Vérifiez `configured` avant de transmettre sa valeur à `ProcessSpec`. Cette opération configure l’enfant sans modifier l’environnement du parent. Voir [environnement et répertoire de travail](/docs/domains/process/environment-and-directory/).

## Code source

- [Environment.hpp: déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/Environment.hpp#L134)
- [Fournisseur POSIX: Linux, macOS et Android](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [Fournisseur Windows: handles de processus et configuration des flux](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)
- [Fournisseur WASI : validation de la configuration ; lancement natif indisponible](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWasiUnsupported.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Contrat conceptuel](/docs/domains/process/environment-and-directory/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
