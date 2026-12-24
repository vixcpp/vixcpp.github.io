# vix::Result<T>

[Référence Standard](/docs/reference/standard/) / `vix::Result<T>` · **En-tête :** `<vix/Result.hpp>` · **Espace de noms :** `vix`

Une opération terminée possède soit un `T` réussi, soit une [`Error`](/docs/reference/standard/types/error/). Une réussite peut garder sa valeur disponible ou l'avoir déjà consommée. Le [guide](/docs/standard/results/) explique le modèle de programmation.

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

## Paramètre de template

`T` doit être un type non qualifié, ni référence, ni tableau, ni `void`, ni `Error`. Instanciez le Result avec un type complet constructible par le constructeur choisi. Une valeur uniquement déplaçable est permise ; la copie du Result devient alors indisponible.

<span id="contract"></span>

## Invariants

Un Result observable possède exactement un `T` ou une `Error`. Si la construction échoue, aucun Result n'est produit. Une réussite consommée reste une réussite. Aucune méthode publique ne teste la disponibilité de la valeur. L'affectation est supprimée ; l'implémentation actuelle utilise `std::variant<T, Error>` et un indicateur de consommation, mais leur disposition n'est pas une promesse ABI.

## Interface publique

| Identité | Fonction |
| --- | --- |
| [Constructeurs](#construction) | Copient ou déplacent `T` ou `Error` dans l'alternative active. |
| [Construction par copie et déplacement](#copy-move) | Crée un autre Result avec la même alternative et la même condition de consommation. |
| [Conversion booléenne](#operator-bool) | Observe réussite ou échec. |
| [`value()`](#value) | Emprunte sur lvalue ; consomme sur rvalue. |
| [`take()`](#take) | Transfère la valeur réussie une fois. |
| [`error()`](#error) | Accède à l'Error d'échec. |
| [Affectation](#assignment) | Les deux affectations sont supprimées. |
| [Destructeur](#destructor) | Détruit l'alternative active. |

<span id="member-contracts"></span>

### Construction

```cpp
Result() = delete;
Result(const T &value);
Result(T &&value);
Result(const Error &error);
Result(Error &&error);
```

Les quatre constructeurs de valeur et d'erreur sont implicites. `const T&` et `const Error&` copient ; `T&&` et `Error&&` déplacent l'alternative choisie. L'argument doit rester valide pendant la construction. Pour un `T` uniquement déplaçable, construisez depuis une rvalue. Un constructeur peut hériter des exceptions de `T` ; la copie d'Error suit sa politique d'allocation. Une fonction retournant `Result<T>` peut retourner directement `T` ou `Error`. La construction par défaut est interdite car elle ne définirait aucune issue.

<span id="moved-from-objects"></span>

### Copy Move

```cpp
Result(const Result &) = default;
Result(Result &&) noexcept(
    std::is_nothrow_move_constructible_v<std::variant<T, Error>>) = default;
```

La copie duplique l'alternative active et l'indicateur de consommation si `T` est copiable. La valeur copiée appartient indépendamment à la copie ; copier un Result déjà consommé conserve cette condition. La construction par déplacement transporte aussi l'indicateur et déplace l'alternative active. Elle est conditionnellement `noexcept` selon la déclaration ; un déplacement qui lève ne produit aucun Result destination. La valeur source déplacée suit les règles de son type ; ne la supposez pas vide. Déplacer ou détruire la source pendant qu'un autre thread y accède exige une synchronisation.

### Operator Bool

```cpp
[[nodiscard]] explicit operator bool() const noexcept;
```

Retourne `true` lorsque `T` est actif, même après consommation ; retourne `false` lorsque `Error` est active. N'examine ni une valeur booléenne portée, ni sa disponibilité. Utilisez `if (result)`, `if (!result)` ou `static_cast<bool>(result)`. Cette observation constante exige un objet stable ; elle ne synchronise pas un déplacement ou une destruction concurrents.

### Value

```cpp
[[nodiscard]] T &value() &;
[[nodiscard]] const T &value() const &;
[[nodiscard]] T &&value() &&;
```

**Précondition :** réussite non consommée. Les surcharges lvalue renvoient une référence empruntée sans consommer. La surcharge rvalue renvoie `T&&` et marque la valeur consommée avant de retourner. La référence dépend de l'objet contenu ; elle ne doit pas survivre au Result ni servir après invalidation de cet objet. Toute surcharge appelée sur un échec ou après consommation invoque `std::terminate()` ; ni Error ni exception n'est retournée. Pour le transfert ordinaire, préférez [`take()`](#take).

### Take

```cpp
[[nodiscard]] T take() noexcept(std::is_nothrow_move_constructible_v<T>);
```

**Précondition :** réussite non consommée. Marque la valeur consommée, puis construit le `T` retourné par déplacement. L'objet retourné possède ce que le déplacement de `T` transfère. Le Result se convertit encore en vrai, mais sa valeur n'est plus accessible. Si le déplacement lève, la consommation est déjà enregistrée ; réessayer viole le contrat. Appeler `take()` sur un échec ou après consommation termine. Une consommation concurrente du même objet exige une synchronisation externe.

### Error

```cpp
[[nodiscard]] Error &error() &;
[[nodiscard]] const Error &error() const &;
[[nodiscard]] Error &&error() &&;
```

**Précondition :** échec. Les surcharges lvalue empruntent l'Error stockée ; la surcharge rvalue offre `Error&&` pour la déplacer. Cet accès rvalue n'a pas d'indicateur de consommation. La référence ne doit pas survivre à l'Error contenue ; après déplacement, ne supposez pas que le diagnostic source est intact. Appeler `error()` sur une réussite termine. Comparez [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), pas le message, pour décider dans un programme.

<span id="special-members"></span>

### Assignment

```cpp
Result &operator=(const Result &) = delete;
Result &operator=(Result &&) = delete;
```

Aucune alternative ne peut être remplacée par affectation. Construisez un nouveau Result. Cette suppression évite aussi une affectation qui romprait l'invariant à deux alternatives si une opération sur la valeur levait.

### Destructor

```cpp
~Result() = default;
```

Détruit le `T` ou l'Error actif. Le destructeur ne récupère pas les ressources déjà transférées par `take()`. Les références empruntées deviennent invalides à la destruction. Celle-ci ne doit pas être concurrente avec un accès au même objet.

## Erreurs, exceptions et sécurité concurrente

Un échec **contenu** dans Result est une issue opérationnelle. L'accès à la mauvaise alternative ou après consommation est une violation de contrat qui termine en Debug comme en Release. Construction, copie et déplacement peuvent hériter des exceptions de `T` ; les diagnostics Error suivent la politique d'allocation du Standard. L'observation constante concurrente n'est sûre que si le Result est stable et que le type stocké l'autorise. Accès mutable, consommation, déplacement et destruction du même objet exigent une synchronisation applicative. Result ne synchronise pas la valeur.

## Coût et ressources

Observer et accéder ne parcourent pas de collection externe. Le coût de copie et déplacement dépend de `T` ou Error ; ces types peuvent allouer. Taille et alignement dépendent des deux alternatives et de l'implémentation. Aucune taille fixe, absence d'allocation ou stabilité ABI n'est promise.

## Exemple

```cpp
vix::Result<int> outcome = 42;
if (outcome)
{
    int number = outcome.take();
    // outcome still reports success; number owns the returned int.
}
```

Cet extrait est partiel ; voir les [programmes complets](/docs/standard/results/) et le [guide de consommation](/docs/standard/results/moving-and-consuming/).

<span id="source-code"></span>

## Source

[Déclaration et implémentation de Vix 3.0.2](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/Result.hpp#L108).

<span id="related-documentation"></span>

## Voir aussi

[`Result<void>`](/docs/reference/standard/types/result-void/) · [Propriété et durée de vie](/docs/standard/results/ownership/) · [Violations de contrat](/docs/standard/results/contract-violations/)
