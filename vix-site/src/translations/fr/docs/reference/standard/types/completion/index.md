# vix::Completion<T>

**En-tête :** `<vix/Completion.hpp>` · **Espace de noms :** `vix`

## Déclaration

```cpp
template <typename T>
class Completion
{
public:
    Completion() = delete;

    Completion(const T &value);
    Completion(T &&value);
    Completion(const Error &error);
    Completion(Error &&error);
    Completion(const Result<T> &result);
    Completion(Result<T> &&result);

    [[nodiscard]] static Completion cancelled() noexcept;

    Completion(const Completion &) = default;
    Completion(Completion &&) noexcept(
        std::is_nothrow_move_constructible_v<
            std::variant<T, Error, detail::cancelled_completion_tag>>) = default;

    Completion &operator=(const Completion &) = delete;
    Completion &operator=(Completion &&) = delete;
    ~Completion() = default;

    [[nodiscard]] CompletionStatus status() const noexcept;

    [[nodiscard]] T &value() &;
    [[nodiscard]] const T &value() const &;
    [[nodiscard]] T &&value() &&;
    [[nodiscard]] T take() noexcept(std::is_nothrow_move_constructible_v<T>);

    [[nodiscard]] Error &error() &;
    [[nodiscard]] const Error &error() const &;
    [[nodiscard]] Error &&error() &&;
};
```

Issue finale de réussite, d’échec ou d’annulation.

`T` suit les mêmes restrictions de valeur que `Result<T>`. La déclaration publique rejette les types `void`, références, qualifiés `cv`, tableaux et `Error`. `detail::cancelled_completion_tag` apparaît dans la spécification d’exception du constructeur de déplacement, mais ne constitue pas un point d’extension public. `Completion` n’est pas un futur. Accéder à l’état incorrect ou appeler `take()` plusieurs fois termine le processus. Après `take()`, l’état reste `Success`, mais la valeur est consommée. L’affectation est supprimée.

## Contrat

| Aspect | Comportement |
| --- | --- |
| Paramètre de modèle | `T` n’est ni `void`, ni une référence, ni qualifié `cv`, ni un tableau, ni `Error` ; `Completion<void>` est une spécialisation distincte. |
| État | Exactement une valeur de réussite, une `Error` d’échec ou un marqueur d’annulation. Un `Result<T>` se convertit seulement en réussite ou en échec. |
| Retour et durée de vie | `value()` et `error()` empruntent le stockage actif lorsqu’elles sont appelées sur une lvalue ; `take()` déplace une fois la valeur de réussite. |
| Préconditions | Examinez `status()` avant un accès propre à un état. Accéder au mauvais état ou à une valeur consommée termine le processus. |
| Exceptions | Construire ou déplacer `T` suit le comportement de `T` ; `take()` consomme la valeur avant de tenter son déplacement. |
| Sûreté entre threads | L’observation concurrente dépend du type contenu ; déplacer ou détruire le même achèvement exige une synchronisation. |

## Interface publique

| Membre | Déclaration et comportement |
| --- | --- |
| [`construction`](#construction) | Construit une réussite à partir de `T`, un échec à partir d’`Error`, ou l’un ou l’autre à partir de `Result<T>` ; la conversion ne produit pas d’annulation. |
| [`cancelled`](#cancelled) | `static Completion<T> cancelled() noexcept` : construit l’état annulé sans valeur ni erreur. |
| [`copy_move`](#copy-move) | Copie si le type de valeur le permet, ou déplace ; l’affectation est supprimée. |
| [`status`](#status) | `CompletionStatus status() const noexcept` : examine l’état final. |
| [`value`](#value) | Les trois surcharges qualifiées par référence accèdent seulement à la valeur de réussite ; l’accès sur une rvalue la consomme. |
| [`take`](#take) | `T take()` : déplace une fois la valeur de réussite. |
| [`error`](#error) | Les trois surcharges qualifiées par référence accèdent seulement à l’erreur d’échec. |

## Contrats des membres

### Construction

```cpp
Completion(const T &value);
Completion(T &&value);
Completion(const Error &error);
Completion(Error &&error);
Completion(const Result<T> &result);
Completion(Result<T> &&result);
```

`const T&` copie une valeur dans Success ; `T&&` la déplace. `const Error&` copie une erreur opérationnelle dans Failure ; `Error&&` la déplace. L'appelant conserve l'objet original après une copie ; le contenu d'une source déplacée ne doit pas être présumé. Construire une Error peut effectuer des allocations et ne signifie pas que l'opération a déjà été exécutée.

`const Result<T>&` copie sa valeur réussie ou son Error. `Result<T>&&` obtient la réussite par la méthode de transfert du Result source ou déplace l'Error au moyen de son accès rvalue. Un Result réussi doit posséder une valeur non consommée ; sinon la construction viole le contrat Result et termine le processus. Aucune surcharge ne produit Cancelled. Disponibilité des copies et déplacements, ainsi que leurs exceptions possibles, suivent la construction de `T` ou d'Error. La conversion inverse automatique n'existe pas car Cancelled n'a pas d'équivalent dans Result.

### Cancelled

`static Completion<T> cancelled() noexcept`

Construit une issue terminale Cancelled sans `T` ni Error. Cette fabrique `[[nodiscard]]` est `noexcept`. Elle ne demande, ne coordonne et n'explique aucune annulation d'un travail déjà en cours.

### Copy Move

```cpp
Completion(const Completion &) = default;

Completion(Completion &&) noexcept(
    std::is_nothrow_move_constructible_v<
        std::variant<T, Error, detail::cancelled_completion_tag>>) = default;
```

La construction par copie copie l'alternative active et l'indicateur `value_taken_` ; pour un `T` non copiable, elle est inutilisable. La construction par déplacement déplace l'alternative active et copie l'état de consommation dans la destination. Sa condition `noexcept` dépend de la possibilité de déplacer le variant sans exception. Déplacer le Completion entier n'appelle pas `take()` et ne change pas son statut en Cancelled. L'alternative source déplacée suit les règles de `T` ou d'Error ; ne pas présumer de son contenu. Ces constructeurs ne créent aucune opération asynchrone.

### Status

`CompletionStatus status() const noexcept`

Retourne l'alternative terminale active sans la consommer. Les appels répétés sont valides, y compris après `take()`, lorsque Success reste Success. Ce membre `[[nodiscard]]` est `noexcept` ; il ne synchronise pas les threads et ne renseigne pas sur la disponibilité d'une valeur consommée.

### Value

```cpp
[[nodiscard]] T &value() &;
[[nodiscard]] const T &value() const &;
[[nodiscard]] T &&value() &&;
```

`value() &` emprunte un `T&` mutable ; `value() const &` emprunte un `const T&`. Aucune ne consomme. Les références sont valides seulement pendant la vie du Completion et de son contenu actif, sous réserve d'absence de modification incompatible. `value() &&` marque la valeur comme consommée **avant** de renvoyer `T&&` ; cette référence désigne toujours le stockage interne. Elle ne construit pas à elle seule une nouvelle valeur. Les trois surcharges exigent Success et une valeur non consommée. Un accès au mauvais état ou à une valeur consommée termine le processus par le chemin interne de violation de contrat. Il n'existe pas d'interrogation publique de l'indicateur de consommation.

### Take

`T take() noexcept(std::is_nothrow_move_constructible_v<T>)`

Exige Success et une valeur non consommée. Marque la valeur comme consommée, puis construit par déplacement un `T` pour l'appelant. Le statut reste Success, mais un nouvel appel à `value()` ou `take()` termine le processus. `take()` est conditionnellement `noexcept` lorsque le déplacement de `T` l'est. Si `T` lance une exception pendant le déplacement, elle peut se propager **après** l'enregistrement de la consommation ; le transfert ne peut pas être recommencé par Completion. Le `T` déplacé demeure dans l'alternative active jusqu'à sa destruction.

### Error

```cpp
[[nodiscard]] Error &error() &;
[[nodiscard]] const Error &error() const &;
[[nodiscard]] Error &&error() &&;
```

`error() &` emprunte un `Error&` mutable ; `error() const &` emprunte un `const Error&` ; `error() &&` retourne un `Error&&` dans l'alternative active. Toutes exigent Failure ; un accès depuis Success ou Cancelled termine le processus. Contrairement à l'accès rvalue de la valeur réussie, celui d'Error ne possède pas d'indicateur de consommation. Déplacer l'Error peut modifier son contenu selon son contrat de déplacement ; le Completion indique toujours Failure. Les références et vues empruntées ne peuvent survivre à leur propriétaire ou à une modification qui les invalide.

## Membres spéciaux

### Affectation

```cpp
Completion &operator=(const Completion &) = delete;

Completion &operator=(Completion &&) = delete;
```

L’affectation par copie et par déplacement est supprimée.

### Destructeur

`~Completion() = default;`

Détruit l’état final actif.

## Objets après déplacement

Un déplacement transfère la valeur ou l’erreur active stockée dans l’objet de destination. Ne dépendez pas de la valeur de l’achèvement déplacé ; détruisez cet objet lorsque vous n’en avez plus besoin. L’affectation n’est pas disponible.

## Exemple

```cpp
vix::Completion<int> completion = 42;
if (completion.status() == vix::CompletionStatus::Success)
{
    int value = completion.take();
    // completion still reports Success, but its payload is consumed.
}
```

Ce fragment ne lance aucune exécution asynchrone. Le fournisseur de l’opération décide quelle issue finale construire si l’achèvement et l’annulation entrent en concurrence.

## Code source

- [Completion.hpp : modèle public et implémentation dans l’en-tête](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/Completion.hpp#L147)

## Documentation associée

- [Présentation de Standard](/docs/standard/)
- [Référence API de Standard](/docs/reference/standard/)
- [Concept et exemple complet](/docs/standard/completion/)
