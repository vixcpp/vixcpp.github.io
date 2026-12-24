## Result : Résultats sans valeur {#result-void}

Initialisation, validation et nettoyage peuvent réussir sans produire de donnée. Un retour `void` n'explique pas un échec ordinaire ; un `bool` peut le signaler sans l'identifier. [`Result<void>`](/docs/reference/standard/types/result-void/) exprime soit une réussite sans valeur, soit un échec avec une [`Error`](/docs/reference/standard/types/error/).

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

constexpr auto invalid = vix::ErrorIdentity::define<"example.configuration">(1);

vix::Result<void> validate(int workers)
{
    if (workers <= 0)
    {
        return vix::Error(invalid, "workers must be positive");
    }
    return vix::Result<void>::success();
}

int main()
{
    auto good = validate(2);
    auto bad = validate(0);
    if (!good || bad)
    {
        return 1;
    }
    return vix::print("valid") && vix::print(bad.error().message()) ? 0 : 2;
}
```

**Terminal**

```console
$ vix main.cpp
valid
workers must be positive
```

La [commande d’exécution directe](/docs/toolchain/commands/run/) lance ce programme complet.

`validate(2)` réussit avec [`success()`](/docs/reference/standard/types/result-void/#success). `validate(0)` retourne une erreur. L'appelant vérifie les deux issues et n'accède à `error()` que sur l'échec. La seconde ligne du terminal provient du message diagnostique ; les applications doivent classer les erreurs par identité.

`Result<void>` n'a ni `value()` ni `take()`. Son état réussi est une alternative distincte, pas un objet vide faisant office de `T`. Il ne peut pas être construit par défaut ni affecté. La copie et le déplacement à la construction sont disponibles selon les opérations de l'erreur portée. Appeler `error()` sur une réussite termine le processus. Préférez `void` lorsque l'échec ne fait pas partie du contrat de retour ; utilisez `Result<void>` lorsque l'appelant doit réagir à une erreur opérationnelle Vix.
