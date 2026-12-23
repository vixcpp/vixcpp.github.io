# vix::MonotonicInstant

**En-tête :** `<vix/MonotonicInstant.hpp>` · **Espace de noms :** `vix`

## Déclaration

Extrait de l’interface publique ; les corps des fonctions définies dans l’en-tête et la représentation privée sont omis.

```cpp
class MonotonicInstant
{
public:
    constexpr MonotonicInstant() noexcept = default;
    [[nodiscard]] static constexpr MonotonicInstant min() noexcept;
    [[nodiscard]] static constexpr MonotonicInstant max() noexcept;
    [[nodiscard]] constexpr std::optional<MonotonicInstant>
    try_add(Duration duration) const noexcept;
    [[nodiscard]] constexpr std::optional<MonotonicInstant>
    try_subtract(Duration duration) const noexcept;
    [[nodiscard]] friend constexpr MonotonicInstant operator+(
        MonotonicInstant instant, Duration duration) noexcept;
    [[nodiscard]] friend constexpr MonotonicInstant operator-(
        MonotonicInstant instant, Duration duration) noexcept;
    [[nodiscard]] friend constexpr Duration operator-(
        MonotonicInstant left, MonotonicInstant right) noexcept;
    [[nodiscard]] friend constexpr auto operator<=>(MonotonicInstant, MonotonicInstant) noexcept = default;
};
```

Instant du domaine d’horloge stable propre au processus.

La construction par défaut donne la représentation zéro, pas l’heure courante. Aucune allocation. La persistance ou la comparaison d’instants entre processus n’est pas prise en charge. L’arithmétique vérifiée retourne un `std::optional` ; une opération arithmétique ordinaire non représentable termine le processus.

## Contrat

| Aspect | Comportement |
| --- | --- |
| Représentation | Point exprimé en nanosecondes signées dans un domaine d’horloge stable propre au processus ; la construction par défaut donne la représentation zéro. |
| Valeur de retour | La soustraction de deux instants produit une `Duration` ; l’ajout ou la soustraction d’une durée produit un instant. |
| Préconditions | Ne comparez ou soustrayez que des valeurs du même domaine d’horloge monotone. Ne conservez pas les instants entre processus. |
| Échec | Les décalages vérifiés retournent `nullopt` en cas de dépassement ; les décalages non vérifiés et les différences non représentables terminent le processus. |
| Propriété | Valeur simple sans stockage dynamique. |

## Interface publique

| Membre | Déclaration et comportement |
| --- | --- |
| [`construction`](#construction) | `MonotonicInstant() noexcept` : représentation zéro. |
| [`bounds`](#bounds) | Valeurs extrêmes représentables. |
| [`checked_arithmetic`](#checked-arithmetic) | Retourne `nullopt` si le résultat ne peut pas être représenté. |
| [`operators`](#operators) | `operator+(MonotonicInstant, Duration), operator-(MonotonicInstant, Duration), operator-(MonotonicInstant, MonotonicInstant), operator<=>` : décale un instant ou calcule la `Duration` entre deux instants ; un dépassement termine le processus. |

## Contrats des membres

### Construction

`MonotonicInstant() noexcept`

Représentation zéro.

### Bounds

```cpp
[[nodiscard]] static constexpr MonotonicInstant min() noexcept;

[[nodiscard]] static constexpr MonotonicInstant max() noexcept;
```

Valeurs extrêmes représentables.

### Checked Arithmetic

```cpp
[[nodiscard]] constexpr std::optional<MonotonicInstant>
try_add(Duration duration) const noexcept;

[[nodiscard]] constexpr std::optional<MonotonicInstant>
try_subtract(Duration duration) const noexcept;
```

Retourne `nullopt` si le résultat ne peut pas être représenté.

### Operators

`operator+(MonotonicInstant, Duration), operator-(MonotonicInstant, Duration), operator-(MonotonicInstant, MonotonicInstant), operator<=>`

Décale un instant ou calcule la `Duration` entre deux instants ; un dépassement termine le processus.

## Exemple

```cpp
auto started = vix::MonotonicClock::now();
auto later = started.try_add(vix::Duration::milliseconds(1000));

if (later)
{
    auto interval = *later - started;
}
```

`try_add` évite de violer le contrat si le décalage fait dépasser la plage de l’instant. Voir [temps et échéances](/docs/standard/time/).

## Code source

- [MonotonicInstant.hpp : déclaration publique et implémentation dans l’en-tête](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/MonotonicInstant.hpp#L92)

## Documentation associée

- [Présentation de Standard](/docs/standard/)
- [Référence API de Standard](/docs/reference/standard/)
- [Concept et exemple complet](/docs/standard/time/)
