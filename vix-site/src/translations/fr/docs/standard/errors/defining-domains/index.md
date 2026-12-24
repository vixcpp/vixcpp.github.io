## Définir des domaines d'erreur {#defining-domains}

Une bibliothèque a besoin d'un vocabulaire que ses appelants reconnaissent sans analyser des messages. Commencez avec une identité, puis attribuez un code distinct à chaque signification du même domaine. Placez les identités publiques dans un en-tête pour que chaque unité de traduction utilise les mêmes définitions.

**Extrait d'en-tête — `config_errors.hpp` :**

```cpp
#include <vix/ErrorIdentity.hpp>

namespace config_errors
{
    inline constexpr auto invalid_format = vix::ErrorIdentity::define<"example.config">(1);
    inline constexpr auto missing_value = vix::ErrorIdentity::define<"example.config">(2);
}
```

L'espace de noms organise les noms C++ ; le littéral est le domaine qui participe à l'égalité. Un second composant peut définir le code `1` de `example.files` sans collision avec celui de `example.config`. Si deux composants publient par erreur le **même** domaine et le même code avec deux significations, Vix les considère égaux. Il n'existe ni réservation globale ni détection des collisions.

Choisissez un domaine propre à l'application ou à la bibliothèque, documentez sa table de codes et ne réutilisez pas un code publié pour un autre sens. Ces conventions relèvent de l'auteur ; [`define()`](/docs/reference/standard/types/erroridentity/#define) ne les vérifie pas. Une identité n'est pas une preuve cryptographique de provenance. Utilisez [la comparaison et le traitement](/docs/standard/errors/#handling) pour décider selon l'identité complète.
