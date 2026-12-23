# vix::Duration

**En-tête :** `<vix/Duration.hpp>` · **Espace de noms :** `vix`

## Déclaration

```cpp
class Duration
{
public:
    constexpr Duration() noexcept = default;

    [[nodiscard]] static constexpr Duration nanoseconds(std::int64_t count) noexcept;
    [[nodiscard]] static constexpr Duration microseconds(std::int64_t count) noexcept;
    [[nodiscard]] static constexpr Duration milliseconds(std::int64_t count) noexcept;
    [[nodiscard]] static constexpr Duration seconds(std::int64_t count) noexcept;
    [[nodiscard]] static constexpr Duration minutes(std::int64_t count) noexcept;
    [[nodiscard]] static constexpr Duration hours(std::int64_t count) noexcept;
    [[nodiscard]] static constexpr Duration days(std::int64_t count) noexcept;
    [[nodiscard]] static constexpr Duration zero() noexcept;
    [[nodiscard]] static constexpr Duration min() noexcept;
    [[nodiscard]] static constexpr Duration max() noexcept;
    [[nodiscard]] static constexpr Duration from_chrono(
        std::chrono::nanoseconds value) noexcept;

    [[nodiscard]] constexpr std::chrono::nanoseconds to_chrono() const noexcept;
    [[nodiscard]] constexpr std::int64_t nanosecond_count() const noexcept;
    [[nodiscard]] constexpr std::optional<Duration> try_add(Duration other) const noexcept;
    [[nodiscard]] constexpr std::optional<Duration> try_subtract(Duration other) const noexcept;
    [[nodiscard]] constexpr std::optional<Duration> try_multiply(std::int64_t factor) const noexcept;
    [[nodiscard]] constexpr std::optional<Duration> try_divide(std::int64_t divisor) const noexcept;

    [[nodiscard]] friend constexpr Duration operator+(Duration left, Duration right) noexcept;
    [[nodiscard]] friend constexpr Duration operator-(Duration left, Duration right) noexcept;
    [[nodiscard]] constexpr Duration operator-() const noexcept;
    [[nodiscard]] friend constexpr Duration operator*(Duration value, std::int64_t factor) noexcept;
    [[nodiscard]] friend constexpr Duration operator*(std::int64_t factor, Duration value) noexcept;
    [[nodiscard]] constexpr Duration operator/(std::int64_t divisor) const noexcept;
    constexpr Duration& operator+=(Duration other) noexcept;
    constexpr Duration& operator-=(Duration other) noexcept;
    constexpr Duration& operator*=(std::int64_t factor) noexcept;
    constexpr Duration& operator/=(std::int64_t divisor) noexcept;
    [[nodiscard]] friend constexpr auto operator<=>(Duration, Duration) noexcept = default;

private:
    // Representation and inline definitions omitted from this excerpt.
};
```

Intervalle signé exprimé en nanosecondes.

La représentation utilise un nombre signé de nanosecondes sur 64 bits. Les jours sont des intervalles fixes de 24 heures. Le type n’utilise pas de stockage dynamique. L’arithmétique vérifiée retourne un `std::optional` ; un dépassement non vérifié ou une division par zéro termine le processus. Les valeurs négatives sont valides, sauf si l’API qui les reçoit les interdit.

## Contrat

| Aspect | Comportement |
| --- | --- |
| Représentation | Nanosecondes signées sur 64 bits. Un jour fixe compte 86 400 secondes ; aucun fuseau horaire ni calendrier n’est stocké. |
| Construction | Les fabriques nommées acceptent un `std::int64_t` signé ; les valeurs converties doivent tenir dans la représentation en nanosecondes. |
| Arithmétique vérifiée | `try_add`, `try_subtract`, `try_multiply` et `try_divide` retournent un `std::optional<Duration>` ; une division invalide retourne `nullopt`. |
| Arithmétique non vérifiée | Les opérateurs terminent le processus en cas de dépassement ou de division par zéro. La division entière tronque vers zéro. |
| Interopérabilité | `from_chrono` et `to_chrono` échangent des `std::chrono::nanoseconds` sans changement d’unité. |
| Propriété et sûreté entre threads | Valeur simple sans état partagé ni allocation sur le tas ; des valeurs indépendantes peuvent être utilisées simultanément. |

## Interface publique

| Membre | Déclaration et comportement |
| --- | --- |
| [`construction`](#construction) | `Duration() noexcept` : construit une durée nulle. |
| [`units`](#units) | Construit dans l’unité nommée ; un dépassement lors de la conversion termine le processus. |
| [`bounds`](#bounds) | Retourne les bornes de la représentation ou zéro. |
| [`from_chrono`](#from-chrono) | `static Duration from_chrono(std::chrono::nanoseconds) noexcept` : convertit depuis des nanosecondes de chrono. |
| [`to_chrono`](#to-chrono) | `std::chrono::nanoseconds to_chrono() const noexcept` : convertit en nanosecondes de chrono. |
| [`nanosecond_count`](#nanosecond-count) | `std::int64_t nanosecond_count() const noexcept` : lit le nombre signé de nanosecondes. |
| [`checked_arithmetic`](#checked-arithmetic) | Retourne `nullopt` en cas de dépassement ou de division invalide. |
| [`operators`](#operators) | `operator+, operator-, unary operator-, operator*, operator/, operator+=, operator-=, operator*=, operator/=, operator<=>` : l’arithmétique non vérifiée termine le processus pour un résultat invalide ; les comparaisons ordonnent les nombres signés. |

## Contrats des membres

### Construction

`Duration() noexcept`

Construit une durée nulle.

### Units

```cpp
[[nodiscard]] static constexpr Duration nanoseconds(std::int64_t count) noexcept;
[[nodiscard]] static constexpr Duration microseconds(std::int64_t count) noexcept;
[[nodiscard]] static constexpr Duration milliseconds(std::int64_t count) noexcept;
[[nodiscard]] static constexpr Duration seconds(std::int64_t count) noexcept;
[[nodiscard]] static constexpr Duration minutes(std::int64_t count) noexcept;
[[nodiscard]] static constexpr Duration hours(std::int64_t count) noexcept;
[[nodiscard]] static constexpr Duration days(std::int64_t count) noexcept;
```

Construit dans l’unité nommée ; un dépassement lors de la conversion termine le processus.

### Bounds

```cpp
[[nodiscard]] static constexpr Duration zero() noexcept;
[[nodiscard]] static constexpr Duration min() noexcept;
[[nodiscard]] static constexpr Duration max() noexcept;
```

Retourne les bornes de la représentation ou zéro.

### From Chrono

`static Duration from_chrono(std::chrono::nanoseconds) noexcept`

Convertit depuis des nanosecondes de chrono.

### To Chrono

`std::chrono::nanoseconds to_chrono() const noexcept`

Convertit en nanosecondes de chrono.

### Nanosecond Count

`std::int64_t nanosecond_count() const noexcept`

Lit le nombre signé de nanosecondes.

### Checked Arithmetic

```cpp
[[nodiscard]] constexpr std::optional<Duration> try_add(Duration other) const noexcept;
[[nodiscard]] constexpr std::optional<Duration> try_subtract(Duration other) const noexcept;
[[nodiscard]] constexpr std::optional<Duration> try_multiply(std::int64_t factor) const noexcept;
[[nodiscard]] constexpr std::optional<Duration> try_divide(std::int64_t divisor) const noexcept;
```

Retourne `nullopt` en cas de dépassement ou de division invalide.

### Operators

La déclaration ci-dessus présente séparément chaque surcharge arithmétique et de comparaison. Les opérateurs binaires retournent de nouvelles valeurs ; les affectations composées modifient la valeur de gauche. Une opération arithmétique invalide termine le processus au lieu de retourner une valeur facultative. Utilisez les méthodes vérifiées lorsqu’un échec doit être traité.

L’arithmétique non vérifiée termine le processus pour un résultat invalide ; les comparaisons ordonnent les nombres signés.

## Exemple

L’arithmétique vérifiée permet à l’appelant de traiter une valeur non représentable :

```cpp
const auto timeout = vix::Duration::seconds(5);
const auto extension = vix::Duration::milliseconds(250);

if (const auto total = timeout.try_add(extension))
{
    // Use *total as a duration of 5.25 seconds.
}
```

Pour un programme complet, voir [temps et échéances](/docs/standard/time/).

## Code source

- [Duration.hpp : déclaration publique et implémentation dans l’en-tête](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/Duration.hpp#L79)

## Documentation associée

- [Présentation de Standard](/docs/standard/)
- [Référence API de Standard](/docs/reference/standard/)
- [Concept et exemple complet](/docs/standard/time/)
