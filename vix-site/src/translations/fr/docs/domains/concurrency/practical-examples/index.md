## Exemples pratiques {#practical-examples}

Ces programmes indépendants ont été compilés et exécutés sous Linux x86-64 avec Vix 3.0.2. Enregistrez chacun comme `main.cpp` dans un répertoire distinct, puis utilisez [`vix main.cpp`](/docs/toolchain/commands/run/). Les transcriptions proviennent d'exécutions après compilation ; une première exécution peut aussi afficher la progression du compilateur. Toutes les valeurs affichées ont été observées et chaque exécution s'est terminée avec le code zéro.

### Propriété des valeurs, échec et copie d'un handle {#practical-examples--value-ownership-failure-and-a-copied-handle}

La ressource accepte quatre travaux : un entier, un `std::unique_ptr<int>` non copiable, un [`Result<int>`](/docs/reference/standard/types/result/) en échec et un `Result<void>` réussi. La copie de [`WorkHandle<int>`](/docs/reference/concurrency/types/workhandle/) peut observer le travail mais ne peut prendre son achèvement après la première consommation.

**main.cpp**

```cpp
#include <memory>
#include <vix/Print.hpp>
#include <vix/concurrency.hpp>

inline constexpr auto invalid_sample = vix::ErrorIdentity::define<"sample.concurrent">(1);

int main()
{
    auto created = vix::concurrency::ExecutionResource::create({2, 2});
    if (!created)
    {
        return 1;
    }
    auto resource = created.take();
    auto value = resource.submit([]
    {
        return 42;
    });
    auto pointer = resource.submit([]
    {
        return std::make_unique<int>(7);
    });
    auto failure = resource.submit([]() -> vix::Result<int>
    {
        return vix::Error(invalid_sample);
    });
    auto no_value = resource.submit([]() -> vix::Result<void>
    {
        return vix::Result<void>::success();
    });
    if (!value || !pointer || !failure || !no_value)
    {
        return 2;
    }
    auto copied = value.value();
    auto first = value.value().take_completion();
    auto second = copied.take_completion();
    auto owned = pointer.value().take_completion();
    auto failed = failure.value().take_completion();
    auto empty = no_value.value().take_completion();
    if (!first || !owned || !failed || !empty || !resource.shutdown())
    {
        return 3;
    }
    if (!vix::print("value:", first.value().take()))
    {
        return 4;
    }
    if (!vix::print("second take rejected:", !second && second.error().identity() == vix::concurrency::errors::completion_already_taken))
    {
        return 5;
    }
    if (!vix::print("owned:", *owned.value().take()))
    {
        return 6;
    }
    if (!vix::print("business failure:", failed.value().status() == vix::CompletionStatus::Failure && failed.value().error().identity() == invalid_sample))
    {
        return 7;
    }
    return vix::print("void success:", empty.value().status() == vix::CompletionStatus::Success) ? 0 : 8;
}
```

```console
$ vix main.cpp
value: 42
second take rejected: true
owned: 7
business failure: true
void success: true
```

L'identité d'erreur `sample.concurrent:1` appartient à l'exemple, pas à Vix. Elle représente un échec métier dans un travail accepté ; l'admission externe et l'observation de l'achèvement réussissent. Le statut de chaque `Completion` est examiné avant la prise de sa valeur. La ressource est arrêtée avant l'affichage des valeurs observées.

### Le résultat d'une notification est distinct du travail {#practical-examples--notification-result-is-independent-of-work-result}

Un latch fait attendre le travailleur jusqu'à l'inscription de la notification. Son rappel s'exécute, modifie un indicateur atomique puis retourne une erreur applicative. [`NotificationRegistration::wait()`](/docs/reference/concurrency/types/notificationregistration/#wait) observe cette erreur tandis que le [`Completion<int>`](/docs/reference/standard/types/completion/) du travail reste réussi. Une inscription après la publication terminale indique `already_ready()` et n'appelle pas le rappel tardif.

**main.cpp**

```cpp
#include <atomic>
#include <latch>
#include <vix/Print.hpp>
#include <vix/concurrency.hpp>

inline constexpr auto notification_failure = vix::ErrorIdentity::define<"sample.concurrent">(2);

int main()
{
    std::latch started(1);
    std::latch release(1);
    std::atomic<bool> called{false};
    auto created = vix::concurrency::ExecutionResource::create();
    if (!created)
    {
        return 1;
    }
    auto resource = created.take();
    auto submitted = resource.submit([&]
    {
        started.count_down();
        release.wait();
        return 9;
    });
    if (!submitted)
    {
        return 2;
    }
    auto handle = submitted.take();
    started.wait();
    auto observed = handle.on_ready([&]() -> vix::Result<void>
    {
        called.store(true);
        return vix::Error(notification_failure);
    });
    if (!observed)
    {
        release.count_down();
        return 3;
    }
    auto subscription = observed.take();
    if (subscription.already_ready())
    {
        release.count_down();
        return 4;
    }
    auto acquired = subscription.take_registration();
    if (!acquired)
    {
        release.count_down();
        return 5;
    }
    auto registration = acquired.take();
    release.count_down();
    auto notification = registration.wait();
    auto completion = handle.take_completion();
    auto stopped = resource.shutdown();
    if (!completion || !stopped)
    {
        return 6;
    }
    if (!vix::print("callback called:", called.load()))
    {
        return 7;
    }
    if (!vix::print("callback error:", !notification && notification.error().identity() == notification_failure))
    {
        return 8;
    }
    if (!vix::print("work success:", completion.value().status() == vix::CompletionStatus::Success))
    {
        return 9;
    }
    auto late = handle.on_ready([]
    {
    });
    return vix::print("already ready:", late && late.value().already_ready()) ? 0 : 10;
}
```

```console
$ vix main.cpp
callback called: true
callback error: true
work success: true
already ready: true
```

L'indicateur et l'erreur du rappel valent true parce que le rappel a effectivement été exécuté. Le latch établit l'ordre d'inscription sans hypothèse temporelle. Un autre travailleur peut exécuter ce rappel. L'indicateur capturé reste vivant jusqu'à la fin de `wait()` et de l'arrêt de la ressource.

Pour une annulation en attente et une saturation déterministes, consultez les programmes complets dans [annulation et échéances](/docs/domains/concurrency/#cancellation-deadlines) et [capacité et arrêt](/docs/domains/concurrency/#capacity-and-shutdown). Le [projet des premiers pas](/docs/domains/concurrency/#getting-started) traite deux groupes avec des travailleurs distincts. [Travail et résultats](/docs/domains/concurrency/#work-and-results) explique chaque couche de résultat.

### Ressources indépendantes et consommation sans attente {#practical-examples--independent-resources-and-nonblocking-consumption}

Ces ressources possèdent des travailleurs et des capacités indépendants. Une fonction retourne un `std::vector<int>`, une autre un [`Completion<void>`](/docs/reference/standard/types/completion/) annulé, et une troisième un `Completion<int>` réussi sur l'autre ressource. [`wait()`](/docs/reference/concurrency/types/workhandle/#wait) observe le travail qui produit le vecteur, puis [`try_take_completion()`](/docs/reference/concurrency/types/workhandle/#try-take-completion) transfère son issue désormais prête sans attendre. Chaque ressource est arrêtée séparément. Ce programme a été exécuté quatre fois avec Vix 3.0.2 sous Linux x86-64 ; chaque exécution a retourné le code zéro.

**main.cpp**

```cpp
#include <vector>
#include <vix/Print.hpp>
#include <vix/concurrency.hpp>

int main()
{
    auto first_created = vix::concurrency::ExecutionResource::create({1, 1});
    auto second_created = vix::concurrency::ExecutionResource::create();
    if (!first_created || !second_created)
    {
        return 1;
    }
    auto first_resource = first_created.take();
    auto second_resource = second_created.take();
    auto values = first_resource.submit([]
    {
        return std::vector<int>{2, 4, 6};
    });
    auto cancelled = first_resource.submit([]
    {
        return vix::Completion<void>::cancelled();
    });
    auto remote = second_resource.submit([]
    {
        return vix::Completion<int>(5);
    });
    if (!values || !cancelled || !remote)
    {
        return 2;
    }
    auto observed = values.value().wait();
    if (!observed)
    {
        return 3;
    }
    auto ready = values.value().try_take_completion();
    auto cancelled_outcome = cancelled.value().take_completion();
    auto remote_outcome = remote.value().take_completion();
    auto first_stopped = first_resource.shutdown();
    auto second_stopped = second_resource.shutdown();
    if (!ready || !ready.value() || !cancelled_outcome || !remote_outcome ||
        !first_stopped || !second_stopped)
    {
        return 4;
    }
    if (ready.value()->status() != vix::CompletionStatus::Success ||
        remote_outcome.value().status() != vix::CompletionStatus::Success)
    {
        return 5;
    }
    const auto numbers = ready.value()->take();
    if (!vix::print("vector size:", numbers.size()))
    {
        return 6;
    }
    if (!vix::print("returned cancellation:", cancelled_outcome.value().status() == vix::CompletionStatus::Cancelled))
    {
        return 7;
    }
    return vix::print("second resource:", remote_outcome.value().take()) ? 0 : 8;
}
```

```console
$ vix main.cpp
vector size: 3
returned cancellation: true
second resource: 5
```

L'issue annulée provient du retour de la fonction elle-même, et non d'une demande d'annulation. Le vecteur appartient à son achèvement terminal jusqu'au transfert par `take()`. Les deux ressources ne partagent implicitement ni file ni état d'annulation.

### Lire deux fichiers sur des travailleurs distincts {#practical-examples--read-two-files-on-separate-workers}

Enregistrez ce programme comme `main.cpp` dans un nouveau répertoire d'exemple vide. Il utilise [Files](/docs/domains/files/) pour les opérations synchrones sur les fichiers et Concurrency pour deux invocations indépendantes. La première exécution crée `concurrency-left.txt` contenant `alpha` et `concurrency-right.txt` contenant `beta`, sans saut de ligne final. La création est exclusive et ne remplace aucun fichier existant. Les deux issues sont vérifiées avant la prise des chaînes. La deuxième exécution détecte les destinations existantes et retourne le code 2 ; Vix affiche ce diagnostic de sortie. Ces exécutions ont été observées sous Linux x86-64 avec Vix 3.0.2.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/concurrency.hpp>
#include <vix/files/Files.hpp>

int main()
{
    using namespace vix::files;
    auto left_path = Path::from_utf8("concurrency-left.txt");
    auto right_path = Path::from_utf8("concurrency-right.txt");
    if (!left_path || !right_path)
    {
        return 1;
    }
    auto left_written = write_utf8(left_path.value(), "alpha", WriteOptions::create_new());
    auto right_written = write_utf8(right_path.value(), "beta", WriteOptions::create_new());
    if (!left_written || !right_written)
    {
        return 2;
    }
    auto created = vix::concurrency::ExecutionResource::create({2, 0});
    if (!created)
    {
        return 3;
    }
    auto resource = created.take();
    auto left = resource.submit([path = left_path.value()]
    {
        return read_utf8(path, ReadLimit{64});
    });
    auto right = resource.submit([path = right_path.value()]
    {
        return read_utf8(path, ReadLimit{64});
    });
    if (!left || !right)
    {
        return 4;
    }
    auto left_result = left.value().take_completion();
    auto right_result = right.value().take_completion();
    auto stopped = resource.shutdown();
    if (!left_result || !right_result || !stopped ||
        left_result.value().status() != vix::CompletionStatus::Success ||
        right_result.value().status() != vix::CompletionStatus::Success)
    {
        return 5;
    }
    return vix::print(left_result.value().take(), right_result.value().take()) ? 0 : 6;
}
```

```console
$ vix main.cpp
Compiling main...
Compiling main 4.60s
alpha beta
$ vix main.cpp
program exited with status 2
```

[`Path::from_utf8()`](/docs/reference/files/types/path/from_utf8/) possède la représentation du chemin. [`write_utf8()`](/docs/reference/files/functions/write_utf8/) avec [`WriteOptions::create_new()`](/docs/reference/files/types/writeoptions/create_new/) empêche le remplacement. Chaque travailleur utilise [`read_utf8()`](/docs/reference/files/functions/read_utf8/) et [`ReadLimit`](/docs/reference/files/types/readlimit/) pour accepter au plus 64 octets de contenu. Les captures des chemins sont des copies ; aucune chaîne locale empruntée ne devient pendante. Ces lectures synchrones occupent leurs travailleurs. Elles ne deviennent pas des opérations Files non bloquantes et d'autres processus peuvent modifier le système de fichiers. Un échec d'écriture après la création d'un fichier peut laisser celui-ci en place ; l'exemple ne fournit ni transaction ni nettoyage automatique. Pour un projet natif exposant les deux composants, déclarez `Files` et `Concurrency` dans [`[targets.sdk]`](/docs/toolchain/manifests/vix-toml/#field-targets-sdk).
