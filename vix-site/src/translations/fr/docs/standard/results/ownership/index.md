# Propriété et consommation d’un résultat

Un [`Result<T>`](/docs/reference/standard/types/result/) possède son `T` actif ou son [`Error`](/docs/reference/standard/types/error/). Il convient donc au retour d’une ressource gérée par RAII. `T` n’a pas besoin d’être copiable : un handle de fichier déplaçable ou un `std::unique_ptr` peut être la valeur contenue.

## Emprunter ou transférer

Sur un résultat lvalue, `value() &` retourne `T&` et `value() const &` retourne `const T&`. La référence obtenue ne doit pas survivre au résultat ni à un déplacement ultérieur de son contenu. La surcharge rvalue `value() &&` retourne `T&&` et marque la valeur consommée. Pour un transfert ordinaire, utilisez `take()` : la valeur est marquée consommée avant son déplacement. Si le déplacement de `T` lance une exception, le transfert ne peut pas être retenté.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

#include <memory>

vix::Result<std::unique_ptr<int>> make_number()
{
    return std::make_unique<int>(42);
}

int main()
{
    auto result = make_number();
    if (!result)
    {
        return 1;
    }
    auto number = result.take();
    return vix::print(*number) ? 0 : 1;
}
```

```console
$ vix main.cpp
42
```

Le résultat possède ici le pointeur jusqu’à son transfert par `take()`. Le destructeur RAII du pointeur reste responsable de la libération de la ressource. Un résultat réussi se convertit encore en `true` après consommation. N’appelez plus `value()` ni `take()` sur lui.

## Contraintes de copie et de déplacement

La construction par copie reproduit l’issue active et l’état de consommation si `T` prend en charge la copie. La construction par déplacement suit le comportement du type contenu. Les affectations par copie et déplacement sont supprimées. La construction par défaut est supprimée car un résultat doit déjà contenir une issue. `Result<T>` refuse les références, les types qualifiés cv, les tableaux, `void` et `Error` comme `T` ; utilisez [`Result<void>`](/docs/reference/standard/types/result-void/) pour un succès sans valeur.

Un résultat ne peut pas stocker directement une référence C++ empruntée. Vous pouvez stocker un pointeur ou une vue explicite, mais *votre* interface doit alors définir la durée de vie et la synchronisation de l’objet visé. Voir la [propagation des erreurs](/docs/standard/results/error-propagation/) pour conserver la propriété entre couches.
