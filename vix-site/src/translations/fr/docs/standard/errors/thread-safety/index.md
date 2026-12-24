## Sécurité des threads {#thread-safety}

Une `ErrorIdentity` immuable peut être lue concurremment. Différentes copies d'une `Error` peuvent être observées indépendamment. La lecture constante concurrente d'une même `Error` inchangée, cause immuable comprise, est prise en charge. Cela ne transforme pas `Error` en conteneur mutable synchronisé.

**main.cpp**

```cpp
#include <vix/Error.hpp>
#include <vix/Print.hpp>

#include <string>
#include <thread>

int main()
{
    constexpr auto failed = vix::ErrorIdentity::define<"example.task">(1);
    const vix::Error error(failed, "task failed");
    bool left = false;
    bool right = false;
    std::thread first([&] { left = error.identity() == failed && error.message() == "task failed"; });
    std::thread second([&] { right = error.identity() == failed && error.message() == "task failed"; });
    first.join();
    second.join();
    return vix::print(std::string("readers=") + (left && right ? "ok" : "failed")) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp
readers=ok
```

Les threads lisent le même objet immuable. Chacun écrit seulement dans son propre `bool` ; `join()` termine les deux écritures avant la lecture des indicateurs par `main()`. L'erreur et les vues retournées ne sont pas modifiées en concurrence.

| Opération | Règle |
| --- | --- |
| Lire une identité immuable publiée | Partage possible entre threads. |
| Lire une `Error` inchangée | Observation constante concurrente sûre. |
| Enrichir des copies indépendantes | Chaque copie est indépendante au niveau externe ; les causes partagées sont immuables. |
| Affecter, déplacer ou détruire une `Error` pendant sa lecture | Synchronisation externe nécessaire ; les vues empruntées risquent sinon l'invalidation et des data races. |
| Modifier un `Context` pendant sa lecture | Synchronisation externe nécessaire. |

La propriété partagée des causes ne synchronise ni la modification de l'erreur externe, ni son message, ni son vecteur de contextes. Un pointeur ou un `span` emprunté ne prend aucun verrou. Établissez une relation de synchronisation avant de publier une erreur et avant de détruire son propriétaire. Une data race n'est pas un test au résultat déterministe.
