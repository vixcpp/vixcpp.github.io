## Result : Sécurité des threads {#thread-safety}

`Result` est un conteneur d'issue, pas un outil de synchronisation. Un Result local à un thread n'exige pas de verrou supplémentaire du seul fait d'être un Result. Transférer un Result vers un autre thread transfère son objet contenu selon les règles C++ ordinaires de copie ou de déplacement ; le mécanisme environnant doit synchroniser ce transfert.

### Observation synchronisée {#thread-safety--synchronized-observation}

Les deux threads lisent le même résultat stable sous mutex. Le thread principal attend leur fin avant l'affichage : l'ordre des sorties est déterministe. Le verrou permet aussi d'ajouter plus tard des opérations mutables sous la même politique.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

#include <array>
#include <mutex>
#include <thread>

int main()
{
    vix::Result<int> shared = 21;
    std::mutex mutex;
    std::array<int, 2> observations{};
    std::thread first([&]
    {
        std::lock_guard lock(mutex);
        observations[0] = shared.value();
    });
    std::thread second([&]
    {
        std::lock_guard lock(mutex);
        observations[1] = shared.value();
    });
    first.join();
    second.join();
    return vix::print(observations[0], observations[1]) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp
21 21
```

La [commande d’exécution directe](/docs/toolchain/commands/run/) lance ce programme complet.

| Situation | Exigence |
| --- | --- |
| Lectures constantes concurrentes d'un Result stable | Le `T` ou l'`Error` contenu doit aussi permettre l'observation constante concurrente ; aucun thread ne déplace ni ne détruit le Result pendant ce temps. |
| Accès mutable concurrents par `value()` | Synchroniser la valeur selon les règles de `T`. |
| `take()` ou `value()` rvalue sur un Result partagé | Un seul thread peut consommer ; synchroniser avec tous les autres accès. |
| Déplacement ou destruction pendant qu'un autre thread garde une référence issue de `value()` ou `error()` | Attendre la fin de l'emprunt. |
| `Result<std::shared_ptr<T>>` copié entre threads | La propriété partagée ne rend pas un `T` mutable sûr entre threads. |

Par exemple, placez le Result derrière un `std::mutex` si plusieurs threads doivent coordonner l'accès à une même instance. Gardez le verrou pendant l'examen de l'état et l'extraction ou la copie de la valeur. Si la valeur reste mutable et partagée après extraction, appliquez aussi le verrou ou les opérations atomiques appropriées à cette valeur.

Une opération de synchronisation peut publier un Result terminé vers un autre thread, mais Result n'établit pas lui-même cette relation happens-before. N'utilisez pas de data race comme démonstration : le comportement C++ serait indéfini. Voir la [propriété](/docs/standard/results/#ownership) pour les références empruntées et le [déplacement](/docs/standard/results/#moving-and-consuming) pour la consommation unique.
