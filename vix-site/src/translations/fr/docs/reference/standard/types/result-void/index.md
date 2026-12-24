# vix::Result<void>

[Référence Standard](/docs/reference/standard/) / `vix::Result<void>` · **En-tête :** `<vix/Result.hpp>` · **Espace de noms :** `vix`

Représente une opération terminée avec réussite sans valeur, ou échec avec une [`Error`](/docs/reference/standard/types/error/). C'est une spécialisation, pas un `Result<T>` contenant un `T` vide. Voir le [guide sans valeur](/docs/standard/results/result-void/).

## Déclaration

```cpp
template <>
class Result<void>
{
public:
    Result() = delete;
    [[nodiscard]] static Result success() noexcept;
    Result(const Error &error);
    Result(Error &&error);
    Result(const Result &) = default;
    Result(Result &&) noexcept(
        std::is_nothrow_move_constructible_v<
            std::variant<std::monostate, Error>>) = default;
    Result &operator=(const Result &) = delete;
    Result &operator=(Result &&) = delete;
    ~Result() = default;
    [[nodiscard]] explicit operator bool() const noexcept;
    [[nodiscard]] Error &error() &;
    [[nodiscard]] const Error &error() const &;
    [[nodiscard]] Error &&error() &&;
};
```

<span id="contract"></span>

## Invariants

Exactement un marqueur de réussite ou une Error est actif. Aucune valeur ne peut être consommée et il n'existe pas de réussite « consommée ». Construction par défaut et deux affectations sont supprimées.

## Interface publique

| Identité | Fonction |
| --- | --- |
| [`success()`](#success) | Crée une réussite sans donnée. |
| [Constructeurs Error](#construction) | Copient ou déplacent une Error dans l'échec. |
| [Construction par copie et déplacement](#copy-move) | Crée un objet issue distinct. |
| [Conversion booléenne](#operator-bool) | Observe l'alternative. |
| [`error()`](#error) | Accède à l'Error seulement en cas d'échec. |
| [Affectation](#assignment) | Supprimée. |
| [Destructeur](#destructor) | Détruit l'alternative active. |

### Success

```cpp
[[nodiscard]] static Result success() noexcept;
```

Retourne un `Result<void>` réussi sans valeur. C'est la seule fabrique publique de réussite pour la spécialisation. Aucune configuration ni ressource externe n'intervient.

<span id="member-contracts"></span>

### Construction

```cpp
Result() = delete;
Result(const Error &error);
Result(Error &&error);
```

Les constructeurs Error sont implicites. Le premier copie, le second déplace. L'argument doit rester valide pendant la construction. La copie suit éventuellement la politique d'allocation diagnostique d'Error. La construction par défaut est interdite car elle ne décrirait aucune issue.

<span id="moved-from-objects"></span>

### Copy Move

```cpp
Result(const Result &) = default;
Result(Result &&) noexcept(
    std::is_nothrow_move_constructible_v<
        std::variant<std::monostate, Error>>) = default;
```

La copie duplique la réussite ou l'Error. Le déplacement transfère l'état actif selon le type contenu et possède le `noexcept` conditionnel déclaré. Ne vous fiez pas aux diagnostics d'une Error déplacée. Déplacement ou destruction pendant qu'un autre thread observe l'objet exigent une synchronisation.

### Operator Bool

```cpp
[[nodiscard]] explicit operator bool() const noexcept;
```

Retourne vrai pour une réussite, faux pour une Error. Utilisez `if (result)` ou `if (!result)` ; aucune valeur n'est examinée. Cet appel ne synchronise ni déplacement ni destruction du même objet.

### Error

```cpp
[[nodiscard]] Error &error() &;
[[nodiscard]] const Error &error() const &;
[[nodiscard]] Error &&error() &&;
```

**Précondition :** échec. Les surcharges lvalue empruntent Error ; la surcharge rvalue permet son déplacement. Une référence empruntée ne doit pas survivre au Result. Appeler une surcharge sur une réussite invoque `std::terminate()`, sans Error ni exception récupérable. Ne supposez pas que le diagnostic d'une Error déplacée demeure inchangé. Il n'existe ni `value()` ni `take()`.

<span id="special-members"></span>

### Assignment

```cpp
Result &operator=(const Result &) = delete;
Result &operator=(Result &&) = delete;
```

Construisez une nouvelle issue au lieu d'affecter une issue existante.

### Destructor

```cpp
~Result() = default;
```

Détruit le marqueur de réussite ou l'Error. Les références empruntées deviennent invalides. Ne détruisez pas l'objet pendant une observation concurrente.

## Erreurs, ressources et sécurité concurrente

L'Error d'échec est une issue opérationnelle ordinaire ; appeler `error()` sur une réussite est une violation de contrat terminante. Copier Error peut allouer selon sa politique. L'observation constante concurrente d'un objet stable suit les règles de l'Error contenue. Accès mutable à l'erreur, déplacement et destruction exigent une synchronisation. La représentation actuelle `std::variant<std::monostate, Error>` n'est pas une garantie de disposition fixe ni d'ABI.

## Exemple

```cpp
vix::Result<void> done = vix::Result<void>::success();
if (!done)
{
    // Handle done.error().
}
```

Cet extrait est partiel ; le [guide](/docs/standard/results/result-void/) présente un programme complet.

<span id="source-code"></span>

## Source

[Spécialisation Vix 3.0.2](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/Result.hpp#L442).

<span id="related-documentation"></span>

## Voir aussi

[`Result<T>`](/docs/reference/standard/types/result/) · [Propagation](/docs/standard/results/error-propagation/) · [Violations de contrat](/docs/standard/results/contract-violations/)
