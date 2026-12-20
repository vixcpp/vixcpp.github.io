# vix::ErrorIdentity

**En-tête :** `<vix/ErrorIdentity.hpp>` · **Espace de noms :** `vix`

## Déclaration

```cpp
class ErrorIdentity
{
public:
    ErrorIdentity() = delete;

    template <detail::static_domain_literal Domain>
    [[nodiscard]] static consteval ErrorIdentity define(std::uint32_t code);

    [[nodiscard]] constexpr std::string_view domain() const noexcept;
    [[nodiscard]] constexpr std::uint32_t code() const noexcept;

    friend constexpr bool operator==(ErrorIdentity,
                                     ErrorIdentity) noexcept = default;

private:
    // Representation and inline definitions omitted from this excerpt.
};
```

Identité stable d’une erreur opérationnelle : un domaine et un code.

Le domaine est une chaîne littérale statique ; sa vue reste valide pendant toute la durée du programme. Il n’existe pas de constructeur par défaut. Un domaine vide ou un code zéro est rejeté lors de l’évaluation constante. Une identité ne représente aucun état de réussite.

## Contrat

| Aspect | Comportement |
| --- | --- |
| Modèle et paramètres | `define<"domain">(code)` accepte un domaine littéral non vide connu à la compilation et un code `std::uint32_t` non nul. |
| Valeur de retour | `domain()` retourne un `std::string_view` de durée de vie statique ; `code()` retourne le code numérique. |
| Échec | Un domaine vide ou un code zéro rend l’évaluation constante mal formée. Il n’existe ni identité par défaut ni identité de réussite. |
| Comparaison | `operator==` compare le domaine et le code. Les codes de domaines différents sont indépendants. |
| Propriété | Le littéral du domaine possède un stockage statique ; les valeurs d’identité n’entraînent aucune allocation dynamique. |

## Interface publique

| Membre | Déclaration et comportement |
| --- | --- |
| [`define`](#define) | `template <static_domain_literal Domain> static consteval ErrorIdentity define(std::uint32_t code)` : crée une identité à la compilation. |
| [`domain`](#domain) | `std::string_view domain() const noexcept` : chaîne du domaine de durée de vie statique. |
| [`code`](#code) | `std::uint32_t code() const noexcept` : code non nul, dont le sens dépend du domaine. |
| [`operator_equal`](#operator-equal) | `bool operator==(ErrorIdentity, ErrorIdentity) noexcept` : compare le domaine et le code. |

## Contrats des membres

### Define

```cpp
template <detail::static_domain_literal Domain>
[[nodiscard]] static consteval ErrorIdentity define(std::uint32_t code);
```

Crée une identité à la compilation.

### Domain

`std::string_view domain() const noexcept`

Chaîne du domaine de durée de vie statique.

### Code

`std::uint32_t code() const noexcept`

Code non nul, dont le sens dépend du domaine.

### Operator Equal

`bool operator==(ErrorIdentity, ErrorIdentity) noexcept`

Compare le domaine et le code.

## Membres spéciaux

### Construction par défaut

`ErrorIdentity() = delete;`

La construction par défaut est supprimée ; utilisez `define()`.

## Exemple

```cpp
constexpr auto unavailable =
    vix::ErrorIdentity::define<"example.operation">(1);

static_assert(unavailable.domain() == "example.operation");
static_assert(unavailable.code() == 1);
```

Utilisez le domaine et le code numérique pour prendre des décisions dans le programme. [Résultats et erreurs](/docs/standard/results-errors/) montre une identité dans une `Error`.

## Code source

- [ErrorIdentity.hpp : déclaration publique et implémentation dans l’en-tête](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/ErrorIdentity.hpp#L80)

## Documentation associée

- [Présentation de Standard](/docs/standard/)
- [Référence API de Standard](/docs/reference/standard/)
- [Concept et exemple complet](/docs/standard/results-errors/)
