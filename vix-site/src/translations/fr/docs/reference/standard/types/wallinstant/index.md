# vix::WallInstant

**En-tête :** `<vix/WallInstant.hpp>` · **Espace de noms :** `vix`

## Déclaration

Extrait de l’interface publique ; les corps des fonctions définies dans l’en-tête et la représentation privée sont omis.

```cpp
class WallInstant
{
public:
    constexpr WallInstant() noexcept = default;
    [[nodiscard]] static constexpr WallInstant from_unix_nanoseconds(
        std::int64_t count) noexcept;
    [[nodiscard]] static constexpr WallInstant from_chrono(
        std::chrono::sys_time<std::chrono::nanoseconds> value) noexcept;
    [[nodiscard]] constexpr std::int64_t unix_nanosecond_count() const noexcept;
    [[nodiscard]] constexpr std::chrono::sys_time<std::chrono::nanoseconds>
    to_chrono() const noexcept;
    [[nodiscard]] constexpr std::optional<WallInstant>
    try_add(Duration duration) const noexcept;
    [[nodiscard]] constexpr std::optional<WallInstant>
    try_subtract(Duration duration) const noexcept;
    [[nodiscard]] friend constexpr WallInstant operator+(
        WallInstant instant, Duration duration) noexcept;
    [[nodiscard]] friend constexpr WallInstant operator-(
        WallInstant instant, Duration duration) noexcept;
    [[nodiscard]] friend constexpr Duration operator-(
        WallInstant left, WallInstant right) noexcept;
    [[nodiscard]] friend constexpr auto operator<=>(WallInstant, WallInstant) noexcept = default;
};
```

Nombre signé de nanosecondes depuis l’époque Unix.

La construction par défaut représente l’époque Unix. Les nombres négatifs la précèdent. Aucun fuseau horaire n’est stocké. Les observations de l’horloge système peuvent se déplacer dans les deux sens. L’arithmétique vérifiée retourne une valeur facultative ; un dépassement non vérifié termine le processus.

## Contrat

| Aspect | Comportement |
| --- | --- |
| Représentation | Nanosecondes signées depuis l’époque Unix. La construction par défaut représente l’époque ; les valeurs négatives la précèdent. |
| Interopérabilité | `from_chrono` et `to_chrono` échangent des `std::chrono::sys_time` en nanosecondes. |
| Valeur de retour | Soustraire des instants produit une `Duration` ; décaler un instant par une `Duration` produit un instant d’horloge système. |
| Échec | Les décalages vérifiés retournent `nullopt` ; un dépassement non vérifié termine le processus. |
| Comportement de l’horloge | Les instants d’horloge système ne contiennent pas de fuseau horaire et n’impliquent pas des observations monotones. |
| Propriété | Valeur simple sans stockage dynamique. |

## Interface publique

| Membre | Déclaration et comportement |
| --- | --- |
| [`construction`](#construction) | `WallInstant() noexcept` : construit l’horodatage de l’époque Unix. |
| [`from_unix_nanoseconds`](#from-unix-nanoseconds) | `static WallInstant from_unix_nanoseconds(std::int64_t) noexcept` : construit depuis un nombre signé de nanosecondes depuis l’époque. |
| [`from_chrono`](#from-chrono) | `static WallInstant from_chrono(std::chrono::sys_time<std::chrono::nanoseconds>) noexcept` : construit depuis un horodatage système de chrono. |
| [`unix_nanosecond_count`](#unix-nanosecond-count) | `std::int64_t unix_nanosecond_count() const noexcept` : lit les nanosecondes depuis l’époque. |
| [`to_chrono`](#to-chrono) | `std::chrono::sys_time<std::chrono::nanoseconds> to_chrono() const noexcept` : convertit en horodatage système de chrono. |
| [`checked_arithmetic`](#checked-arithmetic) | Retourne `nullopt` en cas de dépassement. |
| [`operators`](#operators) | `operator+(WallInstant, Duration), operator-(WallInstant, Duration), operator-(WallInstant, WallInstant), operator<=>` : décale ou compare des instants d’horloge système ; la différence est une `Duration` ; un dépassement termine le processus. |

## Contrats des membres

### Construction

`WallInstant() noexcept`

Construit l’horodatage de l’époque Unix.

### From Unix Nanoseconds

`static WallInstant from_unix_nanoseconds(std::int64_t) noexcept`

Construit depuis un nombre signé de nanosecondes depuis l’époque.

### From Chrono

`static WallInstant from_chrono(std::chrono::sys_time<std::chrono::nanoseconds>) noexcept`

Construit depuis un horodatage système de chrono.

### Unix Nanosecond Count

`std::int64_t unix_nanosecond_count() const noexcept`

Lit les nanosecondes depuis l’époque.

### To Chrono

`std::chrono::sys_time<std::chrono::nanoseconds> to_chrono() const noexcept`

Convertit en horodatage système de chrono.

### Checked Arithmetic

```cpp
[[nodiscard]] constexpr std::optional<WallInstant>
try_add(Duration duration) const noexcept;

[[nodiscard]] constexpr std::optional<WallInstant>
try_subtract(Duration duration) const noexcept;
```

Retourne `nullopt` en cas de dépassement.

### Operators

`operator+(WallInstant, Duration), operator-(WallInstant, Duration), operator-(WallInstant, WallInstant), operator<=>`

Décale ou compare des instants d’horloge système ; la différence est une `Duration` ; un dépassement termine le processus.

## Exemple

```cpp
auto observed = vix::WallClock::now();
auto standard_time = observed.to_chrono();
auto restored = vix::WallInstant::from_chrono(standard_time);
```

La conversion préserve le nombre de nanosecondes représenté. L’horloge système sous-jacente peut néanmoins être ajustée ; voir [temps et échéances](/docs/standard/time/).

## Code source

- [WallInstant.hpp : déclaration publique et implémentation dans l’en-tête](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/WallInstant.hpp#L93)

## Documentation associée

- [Présentation de Standard](/docs/standard/)
- [Référence API de Standard](/docs/reference/standard/)
- [Concept et exemple complet](/docs/standard/time/)
