# Résultats

Une opération qui peut échouer pour une raison attendue et exploitable doit pouvoir retourner cette raison. [`Result<T>`](/docs/reference/standard/types/result/) contient soit un `T` valide, soit une [`Error`](/docs/reference/standard/types/error/). L’appelant choisit de récupérer, propager ou présenter l’erreur. Une fonction qui retourne seulement `T` ne peut pas exprimer cet échec dans sa valeur de retour.

Utilisez `Result` pour les issues opérationnelles ordinaires, comme des données invalides ou une ressource indisponible. Les exceptions C++ restent appropriées lorsque l’interface établit ce contrat. `Result` ne représente ni un travail en cours, ni l’annulation, ni un code de sortie de processus, ni une erreur de programmation. Utilisez [`Completion`](/docs/standard/completion/) lorsque l’annulation constitue une issue finale distincte.

## Retourner une valeur ou une erreur

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

#include <charconv>
#include <string_view>
#include <system_error>

constexpr auto invalid_count =
    vix::ErrorIdentity::define<"example.count">(1);

vix::Result<int> parse_count(std::string_view text)
{
    int count = 0;
    const auto parsed = std::from_chars(text.data(), text.data() + text.size(), count);
    if (parsed.ec != std::errc{} || parsed.ptr != text.data() + text.size() || count < 0)
    {
        return vix::Error(invalid_count, "count must be a non-negative integer");
    }
    return count;
}

int main()
{
    auto accepted = parse_count("12");
    auto rejected = parse_count("many");
    if (!accepted || rejected)
    {
        return 2;
    }
    return vix::print(accepted.value()) &&
           vix::print(rejected.error().message()) ? 0 : 1;
}
```

```console
$ vix main.cpp
12
count must be a non-negative integer
```

Le programme emploie la bibliothèque standard C++ pour l’analyse et un résultat Vix pour son canal d’échec public. Exécutez-le avec `vix main.cpp` ; voir l’[exécution directe d’une source](/docs/toolchain/commands/run/). Si une opération réussie ne produit aucune valeur, retournez [`Result<void>::success()`](/docs/reference/standard/types/result-void/#success).

## Observer l’état actif

La conversion booléenne explicite indique le succès. En cas de réussite, [`value()`](/docs/reference/standard/types/result/#value) emprunte la valeur et [`take()`](/docs/reference/standard/types/result/#take) la transfère une seule fois. En cas d’échec, [`error()`](/docs/reference/standard/types/result/#error) emprunte l’erreur. Appeler le mauvais accesseur ou relire une valeur consommée viole le contrat et termine le programme en Debug comme en Release. Le résultat reste *réussi* après `take()`, même si sa valeur n’est plus accessible.

La valeur active est stockée dans le résultat. Sa taille exacte dépend de `T` et de la représentation de l’erreur ; il n’existe aucune garantie générale d’absence d’allocation ou d’exception. La construction et le déplacement de `T` suivent le comportement de `T`. L’observation constante concurrente exige que le type contenu l’autorise ; déplacer ou détruire le même résultat nécessite une synchronisation.

Poursuivez avec la [propriété et la durée de vie](/docs/standard/results/ownership/), la [propagation et la récupération](/docs/standard/results/error-propagation/) et l’[interopérabilité C++](/docs/standard/results/interoperability/). La [référence API](/docs/reference/standard/types/result/) donne les surcharges exactes.
