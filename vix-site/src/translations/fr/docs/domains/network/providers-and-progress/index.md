## Fournisseurs et progression {#providers-and-progress}

Un [`Provider`](/docs/reference/network/types/provider/) possède le moteur qui enregistre les sockets, reçoit les événements de disponibilité, traite les échéances et l’annulation, puis planifie les continuations des opérations. La cible Network publique dépend du Standard de Vix. Pour une utilisation TCP ordinaire, elle ne nécessite pas l’édition de liens avec Concurrency, Process, TLS ou HTTP. Le moteur Linux actuel utilise `epoll` et `eventfd` ; macOS choisit `kqueue`, Windows utilise l’interrogation Winsock et Android utilise le fournisseur de la famille Linux. Il s’agit de choix d’implémentation, pas d’une promesse de délais identiques pour les applications.

| Mode | Construction | Progression | Limite entre threads |
| --- | --- | --- | --- |
| Arrière-plan | `Provider::create()` | Le thread du réacteur et les travailleurs de continuation font progresser les opérations. | Une continuation peut reprendre sur un travailleur Network ; ne supposez pas qu’elle reprend sur le thread ayant soumis l’opération. |
| Coopératif | `Provider::create_cooperative()` | Le propriétaire appelle `poll()` de façon répétée sans bloquer, ou `run()` pilote des tours bloquants. | Le fournisseur, ses ressources et ses opérations publiques sont confinés au thread créateur. Déplacer le `Provider` ne change pas son propriétaire. |

La construction d’une `Operation<T>` ne la démarre pas. Sa consommation par `co_await` ou [`run(provider, operation)`](/docs/reference/network/functions/run/) l’enregistre et la démarre. Une opération peut se terminer pendant son démarrage, avant même la suspension effective d’une coroutine. `poll()` rapporte des actions de progression, pas un nombre d’octets, de connexions ou d’achèvements. Il peut retourner zéro alors que du travail reste en attente. Il ne peut pas être appelé récursivement, depuis un autre thread sur un fournisseur coopératif, ni sur un fournisseur d’arrière-plan. Un programme coopératif qui cesse d’appeler `poll()` ne peut pas compter sur la progression des E/S, des échéances ou de l’annulation.

Pour un fournisseur coopératif existant avec du travail en cours, l’appelant sur son thread propriétaire peut exécuter un tour non bloquant et vérifier si ce tour a échoué :

```cpp
auto progressed = provider.poll();
if (!progressed)
{
    // Handle provider progress failure.
    return;
}

// progressed.value() counts progress actions, not completed operations.
```

L’appelant doit continuer à faire progresser le fournisseur tant que des opérations sont en cours. Un seul résultat zéro ne prouve pas que l’opération est terminée ou ne peut plus se terminer.

L’utilitaire coopératif `run()` peut faire progresser une opération unique depuis du code synchrone de premier niveau sur les plateformes prises en charge. Sous WASI Preview 2, la création en arrière-plan et `run()` bloquant ne sont pas pris en charge ; `poll()` coopératif est la voie prévue par le code source, mais son comportement à l’exécution n’a pas été vérifié ici.

`run()` retourne `Result<Completion<T>>`. Un échec extérieur signifie que l’admission ou la préparation par l’exécuteur a échoué, par exemple parce que le fournisseur est arrêté ou que l’appel provient d’un contexte de progression interdit. Un échec intérieur signifie que l’opération a démarré puis a rapporté une erreur de transport ou d’échéance. `run()` bloque l’appelant et n’est pas un planificateur de tâches général ; un pair distant qui ne progresse jamais peut maintenir l’attente, sauf si l’opération dispose d’une échéance ou d’une politique d’annulation effective. Ne l’appelez pas récursivement depuis une continuation du fournisseur.

### Faire progresser deux opérations sur un seul thread {#providers-and-progress--drive-two-operations-on-one-thread}

Cet exemple complet utilise un [`Provider`](/docs/reference/network/types/provider/) coopératif. La petite coroutine `Observed<T>` appartient à l’application : Network ne fournit pas de type `Task` général. Son cadre possède le [`Completion<T>`](/docs/reference/standard/types/completion/) retourné et n’est détruit qu’après l’issue terminale. `connect()` et `accept()` démarrent lorsque les deux coroutines atteignent `co_await` ; le thread propriétaire appelle alors [`poll()`](/docs/reference/network/types/provider/#poll) jusqu’à leur achèvement. Une [`Deadline`](/docs/reference/standard/types/deadline/) de cinq secondes borne chaque opération, mais son expiration doit encore être observée par la progression du fournisseur.

Enregistrez ce fichier sous **main.cpp** :

```cpp
#include <chrono>
#include <coroutine>
#include <exception>
#include <optional>
#include <thread>
#include <utility>
#include <vix/Deadline.hpp>
#include <vix/Duration.hpp>
#include <vix/Print.hpp>
#include <vix/network/Provider.hpp>

template <class T>
struct Observed
{
    struct promise_type;
    using Handle = std::coroutine_handle<promise_type>;

    struct promise_type
    {
        std::optional<vix::Completion<T>> completion;
        Observed get_return_object() { return Observed{Handle::from_promise(*this)}; }
        std::suspend_never initial_suspend() noexcept { return {}; }
        std::suspend_always final_suspend() noexcept { return {}; }
        void return_value(vix::Completion<T> value) { completion.emplace(std::move(value)); }
        void unhandled_exception() { std::terminate(); }
    };

    Handle handle;
    explicit Observed(Handle value) : handle(value) {}
    Observed(const Observed &) = delete;
    Observed(Observed &&) = delete;
    ~Observed() { handle.destroy(); }
    bool done() const { return handle.done(); }
    vix::Completion<T> take() { return std::move(*handle.promise().completion); }
};

template <class T>
Observed<T> observe(vix::network::Operation<T> operation)
{
    co_return co_await std::move(operation);
}

int main()
{
    using namespace vix::network;
    auto address = Address::parse("127.0.0.1");
    if (!address)
    {
        return 1;
    }
    auto endpoint = Endpoint::create(address.take(), 0);
    if (!endpoint)
    {
        return 2;
    }
    auto created = Provider::create_cooperative();
    if (!created)
    {
        return 3;
    }
    auto provider = created.take();
    auto listening = provider.listen(endpoint.value());
    if (!listening)
    {
        return 4;
    }
    auto listener = listening.take();
    auto local = listener.local_endpoint();
    if (!local)
    {
        return 5;
    }
    OperationOptions options;
    options.deadline = vix::Deadline::after(vix::Duration::seconds(5));
    auto accepting = observe(listener.accept(options));
    auto connecting = observe(provider.connect(local.value(), options));
    while (!accepting.done() || !connecting.done())
    {
        auto progress = provider.poll();
        if (!progress)
        {
            // Active awaiters cannot be destroyed before terminal completion.
            std::terminate();
        }
        std::this_thread::sleep_for(std::chrono::milliseconds(1));
    }
    auto accepted = accepting.take();
    auto connected = connecting.take();
    if (accepted.status() != vix::CompletionStatus::Success ||
        connected.status() != vix::CompletionStatus::Success) return 7;
    auto server = accepted.take();
    auto client = connected.take();
    auto a = server.close();
    auto b = client.close();
    auto c = listener.close();
    auto d = provider.shutdown();
    if (!a || !b || !c || !d)
    {
        return 8;
    }
    return vix::print("connected and accepted") ? 0 : 9;
}
```

```console
$ vix main.cpp
connected and accepted
```

L’exécution sous Linux x86-64 avec Vix 3.0.2 a affiché la ligne ci-dessus et s’est terminée avec le code zéro. L’exemple utilise la boucle locale IPv4 et demande un port choisi par le système. `poll()` retourne un nombre d’actions de progression ; l’achèvement est déterminé par les handles des coroutines, sans supposer qu’un nombre positif signifie que les deux sockets sont prêts. Si `poll()` échoue pendant ces deux opérations, ce programme minimal termine explicitement : le déroulement de la pile détruirait des awaiters incomplets et violerait leur contrat de durée de vie. Un véritable type de coroutine applicatif doit définir sa politique face à cet échec fatal de progression et conserver le stockage emprunté jusqu’à l’achèvement terminal dans les chemins ordinaires.
