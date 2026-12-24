## Result : Déplacement et consommation des valeurs {#moving-and-consuming}

Emprunter et transférer sont deux opérations distinctes. Sur une lvalue, [`value()`](/docs/reference/standard/types/result/#value) donne `T&` et laisse l'indicateur de consommation intact. Sur une lvalue constante, il donne `const T&`. Sur une rvalue, `value()` donne `T&&` **et marque la valeur consommée**. [`take()`](/docs/reference/standard/types/result/#take) la marque consommée avant la construction par déplacement et retourne un `T`.

```text
Réussite disponible ── value() & ──→ Réussite disponible
Réussite disponible ── take()    ──→ Réussite consommée + T transféré
Réussite disponible ── value() && ──→ Réussite consommée + accès T&&
Échec               ── error()   ──→ Échec, Error observée
```

La condition « consommée » appartient à la *réussite* ; elle n'est pas une troisième issue opérationnelle. `operator bool()` reste vrai. Appeler `value()` ou `take()` après consommation termine le processus.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

#include <memory>
#include <utility>

int main()
{
    vix::Result<std::unique_ptr<int>> borrowed(std::make_unique<int>(7));
    auto first = std::move(borrowed.value());
    vix::Result<std::unique_ptr<int>> consumed(std::make_unique<int>(9));
    auto second = consumed.take();
    if (!first || !second)
    {
        return 1;
    }
    return vix::print("borrowed reference moved: ", *first) &&
           vix::print("take: ", *second) &&
           vix::print("outcomes: ", static_cast<bool>(borrowed), " ", static_cast<bool>(consumed)) ? 0 : 2;
}
```

**Terminal**

```console
$ vix main.cpp
borrowed reference moved:  7
take:  9
outcomes:  true   true
```

La [commande d’exécution directe](/docs/toolchain/commands/run/) lance ce programme complet.

Le premier `std::move(borrowed.value())` transforme une référence lvalue empruntée en expression rvalue, permettant au constructeur de déplacement de `unique_ptr` de transférer la propriété. Il ne modifie **pas** l'indicateur de consommation de Result. `borrowed.value()` reste appelable selon le contrat, mais le pointeur contenu a été déplacé ; il ne faut pas supposer qu'un `T` déplacé quelconque est vide. Le second `take()` effectue un transfert unique explicite et enregistre la consommation. Aucun résultat ne devient un échec.

| Expression | Effet sur Result |
| --- | --- |
| `result.value()` sur lvalue | Emprunt, sans consommation. |
| `result.take()` | Marque consommé, puis déplace `T`. |
| `std::move(result).value()` | L'accès rvalue marque consommé ; l'appelant doit terminer tout déplacement prévu tant que la référence est valide. |
| `std::move(result.value())` | Forme une rvalue depuis la référence empruntée ; Result n'enregistre pas la consommation. |

La construction par copie duplique l'alternative active et l'indicateur si `T` est copiable. Une copie non consommée se consomme indépendamment ; une copie d'un résultat consommé reste consommée. La construction par déplacement transporte aussi l'indicateur, mais la valeur source déplacée suit les règles propres à `T`. Si le constructeur de déplacement de `T` lève pendant `take()`, l'indicateur a déjà changé et le transfert ne peut pas être réessayé. `std::move` n'effectue pas lui-même un déplacement. Voir les [exceptions](/docs/standard/results/#exceptions-and-types).
