# vix::Result<T>

**En-tête :** `<vix/Result.hpp>` · **Espace de noms :** `vix`

## Déclaration

```cpp
template <typename T>
class Result
{
public:
    Result() = delete;

    Result(const T &value);
    Result(T &&value);
    Result(const Error &error);
    Result(Error &&error);

    Result(const Result &) = default;
    Result(Result &&) noexcept(
        std::is_nothrow_move_constructible_v<std::variant<T, Error>>) = default;

    Result &operator=(const Result &) = delete;
    Result &operator=(Result &&) = delete;
    ~Result() = default;

    [[nodiscard]] explicit operator bool() const noexcept;

    [[nodiscard]] T &value() &;
    [[nodiscard]] const T &value() const &;
    [[nodiscard]] T &&value() &&;
    [[nodiscard]] T take() noexcept(std::is_nothrow_move_constructible_v<T>);

    [[nodiscard]] Error &error() &;
    [[nodiscard]] const Error &error() const &;
    [[nodiscard]] Error &&error() &&;
};
```

Valeur de réussite ou `Error` opérationnelle.

`T` doit être un type différent de `void` et d’`Error`, ni référence, ni qualifié `cv`, ni tableau. Il n’existe ni constructeur par défaut ni affectation. La construction par copie est disponible lorsque `T` est copiable. Un `T` uniquement déplaçable est pris en charge. Accéder à un état invalide ou appeler `take()` une seconde fois termine le processus. `take()` marque la valeur comme consommée avant son déplacement ; un déplacement qui lance une exception ne peut pas être réessayé.

## Contrat

| Aspect | Comportement |
| --- | --- |
| Paramètre de modèle | `T` est un type ordinaire non qualifié, ni référence, ni tableau, ni `void`, et différent d’`Error` ; il peut être uniquement déplaçable. |
| État | Exactement un `T` ou une `Error` est actif. La conversion booléenne vérifie la réussite, pas si `take()` a déjà consommé la valeur. |
| Retour et durée de vie | Les accesseurs appelés sur une lvalue empruntent l’objet contenu. `value()` sur une rvalue expose une référence et marque la valeur comme consommée. `take()` retourne une fois un `T` déplacé. |
| Préconditions | Appelez `value()` ou `take()` uniquement sur une réussite non consommée ; appelez `error()` uniquement sur un échec. |
| Échecs et exceptions | Accéder au mauvais état ou à une valeur consommée termine le processus. La construction et le déplacement de `T` suivent son comportement d’exception ; un `take()` qui lance une exception ne peut pas être réessayé. |
| Sûreté entre threads | L’observation constante concurrente exige que `T` et `Error` puissent être observés sans risque ; déplacer ou détruire le même résultat exige une synchronisation. |

## Interface publique

| Membre | Déclaration et comportement |
| --- | --- |
| [`construction`](#construction) | Construit exactement une valeur de réussite ou une erreur d’échec. |
| [`copy_move`](#copy-move) | Copie si le type de valeur le permet ; le déplacement transfère l’état stocké. L’affectation est supprimée. |
| [`operator_bool`](#operator-bool) | `explicit operator bool() const noexcept` : vaut `true` en cas de réussite, même après extraction de la valeur. |
| [`value`](#value) | Les trois surcharges qualifiées par référence empruntent ou consomment la valeur de réussite ; accéder au mauvais état ou à une valeur consommée termine le processus. |
| [`take`](#take) | `T take()` : déplace une fois une valeur de réussite. |
| [`error`](#error) | Les trois surcharges qualifiées par référence accèdent à l’erreur d’échec ; un accès en état de réussite termine le processus. |

## Contrats des membres

### Construction

```cpp
Result(const T &value);
Result(T &&value);
Result(const Error &error);
Result(Error &&error);
```

Construit exactement une valeur de réussite ou une erreur d’échec.

### Copy Move

```cpp
Result(const Result &) = default;

Result(Result &&) noexcept(
    std::is_nothrow_move_constructible_v<std::variant<T, Error>>) = default;
```

Copie si le type de valeur le permet ; le déplacement transfère l’état stocké. L’affectation est supprimée.

### Operator Bool

`explicit operator bool() const noexcept`

Vaut `true` en cas de réussite, même après extraction de la valeur.

### Value

```cpp
[[nodiscard]] T &value() &;
[[nodiscard]] const T &value() const &;
[[nodiscard]] T &&value() &&;
```

Emprunte ou déplace la valeur de réussite ; accéder au mauvais état ou à une valeur consommée termine le processus.

### Take

`T take() noexcept(std::is_nothrow_move_constructible_v<T>)`

Déplace une fois une valeur de réussite.

### Error

```cpp
[[nodiscard]] Error &error() &;
[[nodiscard]] const Error &error() const &;
[[nodiscard]] Error &&error() &&;
```

Accède à l’erreur d’échec ; un accès en état de réussite termine le processus.

## Membres spéciaux

### Affectation

```cpp
Result &operator=(const Result &) = delete;

Result &operator=(Result &&) = delete;
```

L’affectation par copie et par déplacement n’est pas disponible.

### Destructeur

`~Result() = default;`

Détruit la valeur ou l’erreur active.

## Objets après déplacement

Un déplacement transfère la valeur ou l’erreur active stockée dans l’objet de destination. Ne dépendez pas de la valeur du résultat après déplacement ; détruisez cet objet lorsque vous n’en avez plus besoin. L’affectation n’est pas disponible.

## Exemple

```cpp
vix::Result<int> result = 42;
if (result)
{
    int value = result.take();
    // result remains successful, but its payload is consumed.
}
```

Ce fragment crée une valeur représentant une issue. Il ne lance pas d’opération. Voir [résultats et erreurs](/docs/standard/results-errors/) pour les formes de propagation.

## Code source

- [Result.hpp : modèle public et implémentation dans l’en-tête](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Result.hpp#L108)

## Documentation associée

- [Présentation de Standard](/docs/standard/)
- [Référence API de Standard](/docs/reference/standard/)
- [Concept et exemple complet](/docs/standard/results-errors/)
