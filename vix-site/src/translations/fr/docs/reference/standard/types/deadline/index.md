# vix::Deadline

**En-tête :** `<vix/Deadline.hpp>` · **Espace de noms :** `vix`

## Déclaration

```cpp
class Deadline
{
public:
    Deadline() = delete;

    [[nodiscard]] static constexpr Deadline at(MonotonicInstant boundary) noexcept;
    [[nodiscard]] static constexpr std::optional<Deadline>
    try_after(MonotonicInstant start, Duration duration) noexcept;
    [[nodiscard]] static constexpr Deadline after(MonotonicInstant start,
                                                  Duration duration) noexcept;
    [[nodiscard]] static Deadline after(Duration duration) noexcept;

    [[nodiscard]] constexpr MonotonicInstant boundary() const noexcept;
    [[nodiscard]] constexpr bool reached(MonotonicInstant now) const noexcept;
    [[nodiscard]] bool reached() const noexcept;
    [[nodiscard]] constexpr Duration remaining(MonotonicInstant now) const noexcept;
    [[nodiscard]] Duration remaining() const noexcept;

    [[nodiscard]] static constexpr Deadline earlier(Deadline left,
                                                    Deadline right) noexcept;
    [[nodiscard]] static constexpr std::optional<Deadline>
    earliest(std::optional<Deadline> left,
             std::optional<Deadline> right) noexcept;

    [[nodiscard]] friend constexpr auto operator<=>(Deadline,
                                                    Deadline) noexcept = default;

private:
    // Representation and inline definitions omitted from this excerpt.
};
```

Borne temporelle monotone, sans minuterie active.

Le constructeur par défaut est supprimé ; utilisez `std::optional<Deadline>` pour représenter l’absence de contrainte. Les durées relatives nulles et négatives sont admises. Une échéance n’interrompt pas le travail. L’opération qui la reçoit doit l’appliquer.

## Contrat

| Aspect | Comportement |
| --- | --- |
| Représentation | Borne absolue de type `MonotonicInstant` ; la construction par défaut est supprimée. |
| Construction | `at` accepte une borne ; `after` ajoute une `Duration` signée et peut lire l’horloge ; `try_after` retourne `nullopt` en cas de dépassement. |
| Valeur de retour | `reached` vérifie une observation explicite ou courante ; `remaining` retourne zéro à partir de la borne. |
| Combinaison | `earlier` choisit entre deux échéances ; `earliest` combine des contraintes facultatives et retourne `nullopt` si aucune n’existe. |
| Échec | Une construction non vérifiée ou une différence restante non représentable termine le processus. |
| Application | Une échéance n’a aucun effet de minuterie ou d’annulation. L’opération qui la reçoit décide comment l’appliquer. |

## Interface publique

| Membre | Déclaration et comportement |
| --- | --- |
| [`at`](#at) | `static Deadline at(MonotonicInstant) noexcept` : crée une borne absolue. |
| [`try_after`](#try-after) | `static std::optional<Deadline> try_after(MonotonicInstant, Duration) noexcept` : crée une borne relative ou retourne `nullopt` en cas de dépassement. |
| [`after`](#after) | Crée une borne relative ; la surcharge à un argument lit l’horloge. Un dépassement termine le processus. |
| [`boundary`](#boundary) | `MonotonicInstant boundary() const noexcept` : retourne la borne sans lire l’horloge. |
| [`reached`](#reached) | Indique si une observation explicite ou courante se situe à la borne ou au-delà. |
| [`remaining`](#remaining) | Intervalle restant non négatif, nul après la borne ; une différence non représentable termine le processus. |
| [`earlier`](#earlier) | `static Deadline earlier(Deadline, Deadline) noexcept` : retourne la borne la plus proche. |
| [`earliest`](#earliest) | `static std::optional<Deadline> earliest(std::optional<Deadline>, std::optional<Deadline>) noexcept` : choisit la contrainte disponible la plus proche, ou `nullopt`. |
| [`operator_compare`](#operator-compare) | `operator<=>(Deadline, Deadline)` : ordonne les bornes. |

## Contrats des membres

### At

`static Deadline at(MonotonicInstant) noexcept`

Crée une borne absolue.

### Try After

`static std::optional<Deadline> try_after(MonotonicInstant, Duration) noexcept`

Crée une borne relative ou retourne `nullopt` en cas de dépassement.

### After

```cpp
[[nodiscard]] static constexpr Deadline after(
    MonotonicInstant start, Duration duration) noexcept;

[[nodiscard]] static Deadline after(Duration duration) noexcept;
```

Crée une borne relative ; la seconde surcharge lit l’horloge. Un dépassement termine le processus.

### Boundary

`MonotonicInstant boundary() const noexcept`

Retourne la borne sans lire l’horloge.

### Reached

```cpp
[[nodiscard]] constexpr bool reached(MonotonicInstant now) const noexcept;

[[nodiscard]] bool reached() const noexcept;
```

Indique si une observation explicite ou courante se situe à la borne ou au-delà.

### Remaining

```cpp
[[nodiscard]] constexpr Duration remaining(MonotonicInstant now) const noexcept;

[[nodiscard]] Duration remaining() const noexcept;
```

Intervalle restant non négatif, nul après la borne ; une différence non représentable termine le processus.

### Earlier

`static Deadline earlier(Deadline, Deadline) noexcept`

Retourne la borne la plus proche.

### Earliest

`static std::optional<Deadline> earliest(std::optional<Deadline>, std::optional<Deadline>) noexcept`

Choisit la contrainte disponible la plus proche, ou `nullopt`.

### Operator Compare

`operator<=>(Deadline, Deadline)`

Ordonne les bornes.

## Exemple

L’observation explicite rattache les deux vérifications à la même lecture de l’horloge :

```cpp
const auto now = vix::MonotonicClock::now();
const auto limit = vix::Deadline::try_after(
    now, vix::Duration::seconds(5));

if (limit && !limit->reached(now))
{
    const auto budget = limit->remaining(now);
    // Pass budget or limit to an operation that enforces it.
}
```

`Deadline` ne programme elle-même aucune minuterie. Voir [temps et échéances](/docs/standard/time/) pour un programme complet.

## Code source

- [Deadline.hpp : déclaration publique et implémentation dans l’en-tête](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Deadline.hpp#L91)

## Documentation associée

- [Présentation de Standard](/docs/standard/)
- [Référence API de Standard](/docs/reference/standard/)
- [Concept et exemple complet](/docs/standard/time/)
