## Result : Mémoire et performances {#memory-and-performance}

Un `Result<T>` stocke soit `T`, soit `Error`, et un indicateur de consommation de la valeur réussie. L'implémentation actuelle utilise `std::variant<T, Error>` et un booléen. `Result<void>` utilise un marqueur de réussite ou `Error`. La taille et l'alignement dépendent donc des alternatives et de leur ABI ; cela ne promet ni représentation fixe ni compatibilité binaire entre chaînes de compilation.

### Examiner la taille localement {#memory-and-performance--inspect-object-size-locally}

La sortie suivante a été observée avec Vix 3.0.2 sous Linux x86-64 et GCC 13. Les deux nombres de chaque ligne sont `sizeof` et `alignof` en octets. Réexécutez le programme pour votre cible ; ces valeurs ne sont pas des contrats ABI portables.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

#include <memory>
#include <string>

int main()
{
    return vix::print("int: ", sizeof(vix::Result<int>), alignof(vix::Result<int>)) &&
           vix::print("string: ", sizeof(vix::Result<std::string>), alignof(vix::Result<std::string>)) &&
           vix::print("unique_ptr: ", sizeof(vix::Result<std::unique_ptr<int>>), alignof(vix::Result<std::unique_ptr<int>>)) &&
           vix::print("void: ", sizeof(vix::Result<void>), alignof(vix::Result<void>)) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp
int:  112 8
string:  112 8
unique_ptr:  112 8
void:  104 8
```

La [commande d’exécution directe](/docs/toolchain/commands/run/) lance ce programme complet.

| Coût | Origine |
| --- | --- |
| Stockage de Result | Espace et alignement de l'alternative active, données de variant et indicateur de consommation. |
| Construction par copie | Copie du `T` ou de l'`Error` active et de ses données, si la copie est disponible. |
| Construction par déplacement et `take()` | Suivent le comportement et la spécification d'exception de `T` ou `Error`. |
| `std::string`, `std::vector`, ressources personnalisées | Peuvent allouer ou gérer leur stockage indépendamment de Result. |
| Message, contexte et cause d'Error | Les diagnostics peuvent allouer ; la politique Vix d'échec d'allocation s'applique à ses opérations contrôlées. |

Ne déduisez pas que Result est universellement sans allocation, plus rapide que les exceptions ou de taille constante pour toute valeur. Mesurez le parcours complet de l'application si les performances importent. Évitez de copier un grand `T` simplement pour l'examiner : empruntez par `value() const &` tant que le Result existe, ou transférez par `take()` si la propriété est nécessaire. Ne publiez pas de comparaison de performances sans charge de travail et configuration du compilateur reproductibles.

La représentation actuelle aide à raisonner sur les coûts, mais le code applicatif doit dépendre du [contrat public](/docs/reference/standard/types/result/), pas de la disposition des membres privés. Voir les [garanties et limites](/docs/standard/results/#guarantees-and-limitations).
