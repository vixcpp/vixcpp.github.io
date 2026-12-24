## Result : Propagation et récupération des erreurs {#error-propagation}

<span id="error-propagation--propagate-and-recover-from-errors"></span>

Une opération de bas niveau peut échouer pour une raison que la fonction courante ne peut pas résoudre. Vérifiez d'abord le résultat, puis retournez son [`Error`](/docs/reference/standard/types/error/) à travers votre propre `Result`. Le constructeur depuis `Error` est implicite ; aucune macro de propagation n'est nécessaire.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

constexpr auto invalid = vix::ErrorIdentity::define<"example.quantity">(1);

vix::Result<int> parse_quantity(int value)
{
    if (value < 0)
    {
        return vix::Error(invalid, "quantity is negative");
    }
    return value;
}

vix::Result<int> double_quantity(int value)
{
    auto parsed = parse_quantity(value);
    if (!parsed)
    {
        return parsed.error();
    }
    return parsed.value() * 2;
}

int main()
{
    auto good = double_quantity(4);
    auto bad = double_quantity(-1);
    if (!good || bad || bad.error().identity() != invalid)
    {
        return 1;
    }
    return vix::print(good.value()) && vix::print(bad.error().message()) ? 0 : 2;
}
```

**Terminal**

```console
$ vix main.cpp
8
quantity is negative
```

La [commande d’exécution directe](/docs/toolchain/commands/run/) lance ce programme complet.

Le parcours échoué ne multiplie jamais la valeur. `return parsed.error();` copie l'Error et préserve son identité. Pour un résultat temporaire ou devenu inutile, `return std::move(parsed).error();` peut sélectionner la surcharge rvalue et déplacer l'Error dans le nouveau Result ; n'examinez pas ensuite le contenu déplacé. Le parcours réussi utilise un entier emprunté.

### Transformer en conservant la cause {#error-propagation--translate-while-retaining-the-cause}

Une opération de configuration de plus haut niveau peut exposer sa propre identité tout en conservant l'échec de stockage comme cause. Le contexte ajoute un champ diagnostique sans modifier la nouvelle identité.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

constexpr auto storage_failed = vix::ErrorIdentity::define<"example.storage">(1);
constexpr auto setup_failed = vix::ErrorIdentity::define<"example.setup">(1);

vix::Result<int> read_storage()
{
    return vix::Error(storage_failed, "storage unavailable");
}

vix::Result<int> initialize()
{
    auto read = read_storage();
    if (!read)
    {
        return vix::Error(setup_failed, "initialization failed", read.error())
            .with_context({"component", "settings"});
    }
    return read.take();
}

int main()
{
    auto result = initialize();
    if (result)
    {
        return 1;
    }
    const auto &error = result.error();
    return vix::print("setup failure: ", error.identity() == setup_failed) &&
           vix::print("storage cause: ", error.cause() && error.cause()->identity() == storage_failed) ? 0 : 2;
}
```

**Terminal**

```console
$ vix main.cpp
setup failure:  true
storage cause:  true
```

### Décider à la bonne couche {#error-propagation--decide-at-the-responsible-layer}

- **Propager** si l'appelant peut décider. Conservez l'identité quand elle fait toujours partie de votre contrat public.
- **Enrichir** avec [`with_context()`](/docs/reference/standard/types/error/#with-context) pour un diagnostic utile, comme un champ d'entrée ; l'identité reste la même.
- **Transformer** à une frontière d'abstraction si la couche supérieure possède une autre identité publique. Préservez l'original comme [cause](/docs/standard/errors/#context-and-causes).
- **Récupérer localement** lorsqu'un repli attendu est valide, comme une configuration par défaut. Ne propagez pas un échec que vous avez traité.
- **Arrêter** lorsqu'aucune récupération sûre n'existe ; le point d'entrée peut signaler l'erreur et retourner un code de sortie.

```text
analyser → échec Result<int>
              │ vérifier !result
              ├─ récupérer ici → poursuivre avec une valeur de repli
              └─ retourner Error → échec du Result<U> appelant
```

Le message diagnostique s'adresse aux humains ; comparez les valeurs [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) dans la logique du programme. Une exception levée avant le retour d'un Result ne passe pas automatiquement par ce canal d'échec. Voir la [composition](/docs/standard/results/#composing-operations) et les [contextes et causes d'Error](/docs/standard/errors/#context-and-causes).
