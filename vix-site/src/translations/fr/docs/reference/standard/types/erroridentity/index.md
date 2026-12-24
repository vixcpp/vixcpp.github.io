# vix::ErrorIdentity

**En-tête :** `<vix/ErrorIdentity.hpp>` · **Espace de noms :** `vix` · **Catégorie :** type valeur public

Une identité d'erreur opérationnelle associe un domaine à un code non nul. Elle ne contient ni état de réussite ni message destiné à l'humain.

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
    friend constexpr bool operator==(ErrorIdentity, ErrorIdentity) noexcept = default;
};
```

La déclaration omet la représentation privée. La construction et l'affectation implicites par copie ou déplacement restent disponibles. `ErrorIdentity()` est supprimé ; aucun constructeur public n'accepte un domaine créé à l'exécution.

## Contrat

| Propriété | Signification |
| --- | --- |
| Égalité | Le contenu du domaine et le code doivent tous les deux correspondre. Le domaine est comparé comme chaîne, non par identité du pointeur. |
| Durée de vie du domaine | Le littéral du paramètre de template vit pendant tout le programme. Copier une identité n'alloue pas de stockage de domaine. |
| Stabilité | Un couple publié devrait conserver sa signification. Vix ne peut pas détecter les collisions de sens entre bibliothèques indépendantes. |
| Sécurité des threads | Des valeurs indépendantes ou immuables partagées peuvent être lues concurremment. Synchroniser les écritures sur un même objet. |

## Interface publique

| Membre | Rôle |
| --- | --- |
| [`define`](#define) | Définir une identité à la compilation. |
| [`domain`](#domain) | Emprunter le domaine statique. |
| [`code`](#code) | Lire le code dans ce domaine. |
| [`operator==`](#operator-equal) | Comparer l'identité entière. |

## Contrats des membres

### Define

```cpp
template <detail::static_domain_literal Domain>
[[nodiscard]] static consteval ErrorIdentity define(std::uint32_t code);
```

`Domain` doit être un littéral statique non vide. `code` est converti en `std::uint32_t` selon les règles C++ de passage de paramètre, puis doit être non nul. L'appel est évalué à la compilation ; une valeur connue seulement à l'exécution est refusée. L'implémentation vérifie seulement la longueur du littéral et le code converti non nul. Elle ne valide pas une grammaire de nommage, ne détecte pas un NUL intégré et ne réserve pas les noms globalement. Les arguments négatifs ou hors plage peuvent devenir un autre code non nul : vérifiez la valeur voulue. Un domaine vide ou un code converti nul provoque un échec de compilation. Le domaine n'exige aucune allocation dynamique.

### Domain

```cpp
[[nodiscard]] constexpr std::string_view domain() const noexcept;
```

Retourne une vue du littéral de domaine. La vue est une valeur ; ses caractères restent valables pendant toute la durée du programme, indépendamment de cet objet identité. Elle peut contenir un NUL intégré si le littéral en contient un.

### Code

```cpp
[[nodiscard]] constexpr std::uint32_t code() const noexcept;
```

Retourne le code stocké non nul. Un code n'a de sens qu'avec son domaine.

### Operator Equal

```cpp
friend constexpr bool operator==(ErrorIdentity, ErrorIdentity) noexcept = default;
```

Retourne vrai exactement si le contenu des domaines et les codes sont égaux. C++20 peut synthétiser `!=` à partir de cette égalité. Aucun ordre ni hachage n'est fourni.

## Membres spéciaux

### Default Construction

```cpp
ErrorIdentity() = delete;
```

Une identité ne représente pas « encore indéterminée ». Copier ou affecter une identité existante conserve domaine et code.

## Exemple

```cpp
constexpr auto not_found = vix::ErrorIdentity::define<"example.files">(1);
static_assert(not_found.domain() == "example.files");
static_assert(not_found.code() == 1);
```

Cet extrait suppose `<vix/ErrorIdentity.hpp>`. Voir le [programme complet](/docs/standard/errors/identities/).

## Code source

- [Déclaration publique et implémentation dans l'en-tête](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/ErrorIdentity.hpp#L80)

## Voir aussi

- [Error](/docs/reference/standard/types/error/)
- [Définir des domaines](/docs/standard/errors/defining-domains/)
