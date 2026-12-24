## Result : Modèles pratiques {#practical-patterns}

Les outils natifs combinent souvent validation, construction et récupération. Donnez à chaque opération un contrat limité : un analyseur retourne une valeur analysée ou une erreur ; une fabrique de ressources retourne un propriétaire ou une erreur de création ; le programme principal décide de réessayer, d'utiliser un repli ou de signaler l'échec.

### Valider avant de construire {#practical-patterns--validate-before-constructing}

```cpp
// Fragment: application-defined functions and identities.
auto checked = validate_settings(settings);
if (!checked)
{
    return checked.error();
}
auto engine = create_engine(settings);
if (!engine)
{
    return engine.error();
}
return engine.take();
```

La première fonction peut retourner `Result<void>` ; une validation réussie n'a pas besoin de valeur. La seconde peut retourner `Result<std::unique_ptr<Engine>>`. Construisez le moteur seulement après validation. L'extrait nomme des fonctions applicatives, pas des API Vix.

### Un repli local {#practical-patterns--a-local-fallback}

L'absence du paramètre facultatif est un cas connu : `choose_setting()` transforme seulement cette identité en valeur par défaut réussie. Les autres échecs seraient propagés.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

constexpr auto missing = vix::ErrorIdentity::define<"example.settings">(1);

vix::Result<int> read_setting(bool exists)
{
    if (!exists)
    {
        return vix::Error(missing, "optional setting is absent");
    }
    return 4;
}

vix::Result<int> choose_setting(bool exists)
{
    auto found = read_setting(exists);
    if (found)
    {
        return found.take();
    }
    if (found.error().identity() == missing)
    {
        return 2;
    }
    return found.error();
}

int main()
{
    auto configured = choose_setting(true);
    auto defaulted = choose_setting(false);
    if (!configured || !defaulted)
    {
        return 1;
    }
    return vix::print("configured: ", configured.take()) &&
           vix::print("defaulted: ", defaulted.take()) ? 0 : 2;
}
```

**Terminal**

```console
$ vix main.cpp
configured:  4
defaulted:  2
```

La [commande d’exécution directe](/docs/toolchain/commands/run/) lance ce programme complet.

### Récupérer après un échec attendu {#practical-patterns--recover-from-an-expected-failure}

Un outil en ligne de commande peut traiter l'absence d'un fichier de configuration *facultatif* comme une valeur par défaut valide, tout en propageant les erreurs de syntaxe ou de permission. Comparez l'ErrorIdentity complète du cas « fichier absent ». Construisez une nouvelle valeur réussie pour le repli ; n'accédez pas à `value()` sur le résultat échoué. Un compilateur peut signaler un fichier source mal formé puis continuer avec les autres. Un utilitaire système peut devoir s'arrêter après un échec d'opération privilégiée. Ce sont des politiques applicatives, pas des comportements automatiques de Result.

Pour une chaîne complète et exécutable dont l'ordre est observable, voir [composer des opérations](/docs/standard/results/#composing-operations). Pour la propriété des ressources retournées, voir la [propriété](/docs/standard/results/#ownership). Les [limites](/docs/standard/results/#guarantees-and-limitations) aident à choisir Result à une frontière d'API.
