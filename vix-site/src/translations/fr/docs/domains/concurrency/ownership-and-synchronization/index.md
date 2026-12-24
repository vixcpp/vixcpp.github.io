## Propriété et synchronisation {#ownership-and-synchronization}

Une [`ExecutionResource`](/docs/reference/concurrency/types/executionresource/) possède exclusivement ses travailleurs et son observateur d’échéances. Elle n’est pas copiable ; la construction par déplacement transfère sa propriété. Un [`WorkHandle<T>`](/docs/reference/concurrency/types/workhandle/) est copiable et partage l’état du travail accepté. Détruire un handle n’annule pas le travail. Un propriétaire externe doit conserver la ressource jusqu’à la fin de son arrêt.

### Durée de vie des captures et des résultats {#ownership-and-synchronization--captures-and-result-lifetime}

La fonction acceptée appartient au travail. Une valeur temporaire est déplacée après admission ; une valeur nommée est copiée pendant la préparation. Une référence, un pointeur ou une vue capturés empruntent toujours leur objet cible. Conservez celui-ci jusqu’à l’état terminal du travail, même si tous les handles ont été abandonnés. Capturer une variable locale par référence, puis quitter sa portée alors que le travail attend ou s’exécute est dangereux. Capturez par valeur ou utilisez une propriété partagée appropriée si le travail peut survivre à cette portée.

La fonction et ses captures sont détruites avant la publication de l’état terminal. `wait()` ou une observation de disponibilité marque une limite pour ces captures. L’achèvement stocké possède sa valeur ou son erreur jusqu’à sa consommation par un handle. Les copies du handle ne copient pas le résultat ; une deuxième tentative retourne [`completion_already_taken`](/docs/reference/concurrency/errors/completion_already_taken/). Une valeur empruntée retournée dans `T` reste soumise à ses propres exigences de durée de vie.

L’enregistrement d’une notification possède un rappel distinct. [`deactivate()`](/docs/reference/concurrency/types/notificationregistration/#deactivate) n’attend pas un rappel déjà en cours. [`reset()`](/docs/reference/concurrency/types/notificationregistration/#reset), [`wait()`](/docs/reference/concurrency/types/notificationregistration/#wait) ou la destruction externe après l’arrêt de toute activité fixent la limite de durée de vie des captures du rappel et de leur destructeur. La disponibilité du travail ne suffit pas.

### Visibilité et état partagé {#ownership-and-synchronization--visibility-and-shared-state}

L’achèvement du travail est publié avec synchronisation. Les écritures qui précèdent cette publication deviennent visibles après un `wait()` synchronisé, une observation de disponibilité ou la consommation de l’achèvement. Un rappel de notification démarre après la publication terminale, mais ses propres écritures exigent `NotificationRegistration::wait()` ou un autre point de synchronisation avant qu’un lecteur externe puisse s’y fier. Ces relations de publication ne rendent pas sûrs tous les accès concurrents. Les objets mutables partagés pendant l’exécution du travail requièrent des opérations atomiques, des mutex ou une autre relation *happens-before* valide en C++.

Des instances distinctes de ressource peuvent être utilisées indépendamment. La ressource accepte les soumissions concurrentes et l’annulation externe tant qu’elle est active. Des copies de handle peuvent observer l’état partagé simultanément ; l’achèvement terminal reste consommable une seule fois. Le déplacement ou la destruction du *même objet C++* ne doit pas entrer en concurrence avec l’un de ses appels de membre, même si l’état partagé sous-jacent est synchronisé. `NotificationRegistration` permet les appels concurrents de méthodes d’état sur une instance vivante grâce à son verrou interne, mais le déplacement ou la destruction de cette instance exige un accès exclusif. Des threads externes peuvent appeler l’arrêt simultanément ; ne l’appelez pas depuis un travailleur ou un rappel appartenant à la ressource.

### Règles d’accès par objet {#ownership-and-synchronization--per-object-access-rules}

Ces règles supposent que l’objet C++ lui-même est encore vivant. Un état interne partagé ne rend pas sûr le déplacement ou la destruction simultanés de cet objet.

| Objet | Opérations concurrentes sur un objet vivant | Limite d’accès exclusif |
| --- | --- | --- |
| `ExecutionResource` | Des threads indépendants peuvent soumettre simultanément. Les threads externes peuvent converger vers l’arrêt. | Le déplacement et la destruction ne doivent pas entrer en concurrence avec les appels de membre ; l’arrêt depuis son propre travailleur ou rappel est refusé. |
| `WorkHandle<T>` | Des copies peuvent appeler simultanément les méthodes de disponibilité, d’attente et d’annulation. Une seule copie peut consommer l’achèvement. | Le déplacement ou la destruction d’un même objet handle ne doit pas entrer en concurrence avec un appel sur celui-ci. |
| `NotificationRegistration` | Ses méthodes d’état se synchronisent sur une instance vivante. Un `wait()` externe peut observer la fin du rappel. | Le déplacement et la destruction exigent un accès exclusif à cette instance ; un rappel ne peut pas attendre sa propre réinitialisation. |
| `ReadySubscription` | `already_ready()` lit la décision enregistrée. | Transférez son enregistrement une fois ; ne modifiez ni ne détruisez simultanément la même souscription. |
| `WorkContext` | Une fonction peut copier son jeton afin de partager l’observation de l’annulation. | La référence `WorkContext&` elle-même cesse d’être valide à la fin de cet appel et ne peut pas être conservée. |
| `WorkOptions` | La valeur soumise est copiée dans le chemin d’admission. | Ne modifiez pas le même objet d’options simultanément à la soumission. |

Aucune opération ne protège les données de l’application capturées par une fonction. Un compteur non atomique écrit par deux travailleurs, par exemple, présente une course de données si aucune synchronisation applicative n’ordonne ces accès. Après une attente terminale réussie, les données écrites par ce travail avant publication peuvent être lues grâce à cette synchronisation, à condition qu’aucun autre auteur ne soit encore en concurrence.

### Interopérabilité avec le C++ ordinaire {#ownership-and-synchronization--ordinary-c-interoperability}

Utilisez `std::atomic`, `std::mutex`, `std::latch`, `std::shared_ptr` et RAII selon leurs règles C++ habituelles. Vix ne remplace pas ces outils et ne crée pas de section critique implicite autour d’une fonction. `std::future` et `std::promise` sont des mécanismes distincts ; le handle et l’achèvement de ce domaine n’implémentent pas leurs interfaces. Un [`CancellationToken`](/docs/reference/standard/types/cancellationtoken/) de Standard peut être transmis à d’autres opérations qui l’acceptent, mais chacune applique une annulation coopérative.

Par exemple, une fonction peut capturer un `std::shared_ptr` par valeur pour conserver un objet après la fin de la portée qui l’a soumise. Si plusieurs travailleurs modifient également l’objet pointé, le pointeur partagé ne gère que sa durée de vie ; protégez séparément son état avec un mutex ou des opérations atomiques. Une capture par référence convient si un propriétaire externe attend l’achèvement terminal avant la fin de vie de l’objet référencé.

Avec une `ExecutionResource resource` existante, le fragment suivant maintient le compteur en vie dans la fonction acceptée et sérialise les accès à sa valeur :

```cpp
struct Counter
{
    std::mutex mutex;
    int value{};
};

auto counter = std::make_shared<Counter>();
auto submitted = resource.submit([counter]
{
    std::lock_guard lock(counter->mutex);
    ++counter->value;
});
```

Vérifiez `submitted` avant d’en extraire le handle. Attendez l’achèvement terminal avant de considérer cette opération terminée. Un autre lecteur doit prendre le même mutex pour lire `value` tant qu’un travailleur peut encore l’écrire.

### Un compteur partagé synchronisé {#ownership-and-synchronization--a-synchronized-shared-counter}

Deux travailleurs peuvent exécuter ces fonctions simultanément. Un mutex protège l'entier partagé pendant les deux modifications. Le thread principal consomme les deux issues terminales avant sa lecture, puis arrête la ressource. Les observations terminales publient les écritures précédentes des travailleurs, tandis que le mutex évite une course de données pendant l'exécution. Une attente réussie ne rendrait pas sûres deux écritures simultanées sur un entier non protégé. Le programme a été compilé et exécuté avec Vix 3.0.2 sous Linux x86-64.

**main.cpp**

```cpp
#include <mutex>
#include <vix/Print.hpp>
#include <vix/concurrency.hpp>

int main()
{
    std::mutex mutex;
    int total = 0;
    auto created = vix::concurrency::ExecutionResource::create({2, 0});
    if (!created)
    {
        return 1;
    }
    auto resource = created.take();
    auto first = resource.submit([&]
    {
        std::lock_guard lock(mutex);
        total += 3;
    });
    auto second = resource.submit([&]
    {
        std::lock_guard lock(mutex);
        total += 7;
    });
    if (!first || !second)
    {
        return 2;
    }
    auto first_result = first.value().take_completion();
    auto second_result = second.value().take_completion();
    auto stopped = resource.shutdown();
    if (!first_result || !second_result || !stopped ||
        first_result.value().status() != vix::CompletionStatus::Success ||
        second_result.value().status() != vix::CompletionStatus::Success)
    {
        return 3;
    }
    std::lock_guard lock(mutex);
    return vix::print("total:", total) ? 0 : 4;
}
```

```console
$ vix main.cpp
total: 10
```

L'ordre des additions n'est pas spécifié, mais leur somme vaut dix. Le mutex et l'entier locaux restent vivants jusqu'à la fin des deux fonctions et de l'arrêt. `std::lock_guard` est une synchronisation C++ ordinaire ; Concurrency ne verrouille pas automatiquement les captures.

<a id="ownership-and-synchronization--source-code"></a><a id="ownership-and-synchronization--related-documentation"></a>
