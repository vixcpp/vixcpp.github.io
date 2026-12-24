## Interopérabilité avec C++ {#interoperability}

`vix::Error` est une valeur dotée d'une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) Vix. Ce n'est ni une `std::exception`, ni un `std::error_code`, ni un `std::error_condition`, ni une `std::error_category`. `std::system_error` transporte un `std::error_code` au moyen des exceptions C++ ; `Error` n'en dérive pas. L'`errno` d'un appel système est également un mécanisme distinct et transitoire.

Pour adapter un échec externe, définissez une identité qui appartient à l'abstraction exposée par Vix et copiez le détail externe utile dans un message ou un contexte. Faites-le à une frontière où l'application comprend la signification de l'échec. Vix ne convertit pas automatiquement toutes les exceptions ou tous les codes du système.

**Extrait — code externe déjà capturé par l'appelant :**

```cpp
constexpr auto read_failed = vix::ErrorIdentity::define<"example.files">(1);
vix::Error failure(read_failed, "read failed");
failure = std::move(failure).with_context({"native_code", std::to_string(native_code)});
```

Cet extrait suppose que `native_code` est un entier valide déjà capturé et inclut `<vix/Error.hpp>`, `<string>` et `<utility>`. Ce code natif numérique est ici un contexte de diagnostic, pas automatiquement une identité Vix stable. Conservez la plateforme d'origine si l'appelant doit l'interpréter.

[`Result<T>`](/docs/reference/standard/types/result/) porte `Error` comme alternative d'échec en C++20. `std::expected<T, E>` est un mécanisme C++23 distinct ; une adaptation exige du code explicite et une politique pour `E`. Une frontière interceptant une exception peut aussi construire une `Error`, mais seulement si la traduction conserve les informations nécessaires sans attribuer une mauvaise identité à une exception inconnue. Voir [l'interopérabilité de Result](/docs/standard/results/#interoperability).
