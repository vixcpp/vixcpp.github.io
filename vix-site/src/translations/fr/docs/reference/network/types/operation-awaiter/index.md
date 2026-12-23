# vix::network::Operation<T>::Awaiter

**En-tête :** `<vix/network/Operation.hpp>` · **Espace de noms :** `vix::network`

Type public imbriqué `Operation<T>::Awaiter` utilisé par le protocole des coroutines. Le code applicatif emploie normalement `co_await` au lieu de le construire.

## Déclaration publique et membres

```cpp
template <class T>
class Operation
{
public:
    struct Awaiter
    {
        std::shared_ptr<detail::OperationState<T>> state;
        std::function<void(std::shared_ptr<detail::OperationState<T>>)> starter;

        bool await_ready() const noexcept;
        bool await_suspend(std::coroutine_handle<> h);
        vix::Completion<T> await_resume();
        ~Awaiter();
    };

    // Other Operation<T> members omitted from this nested-type excerpt.
};
```

`T` est le type du résultat réussi de l’opération ; `void` est pris en charge. Les champs de type `detail` de l’awaiter imbriqué sont publics pour le mécanisme des coroutines, et non pour servir de points d’extension stables du transport.

| Membre | Contrat observable |
| --- | --- |
| [`std::shared_ptr<detail::OperationState<T>> state`](#state) | Possède l’état partagé de l’opération pendant l’attente ; le type `detail` n’est pas un point d’extension public. |
| [`std::function<void(std::shared_ptr<detail::OperationState<T>>)> starter`](#starter) | Démarre l’opération pendant `await_suspend` ; fonction appelable destinée à l’implémentation. |
| [`bool await_ready() const noexcept`](#await-ready) | Retourne `false` afin que `await_suspend` effectue l’enregistrement ; un achèvement immédiat peut néanmoins éviter une suspension durable. |
| [`bool await_suspend(std::coroutine_handle<> h)`](#await-suspend) | Enregistre une continuation, appelle le mécanisme de démarrage et fixe la décision de suspension ; `true` signifie suspendu. |
| [`vix::Completion<T> await_resume()`](#await-resume) | Récupère une fois l’achèvement terminal à la reprise. |
| [`~Awaiter()`](#destructor) | Abandonne l’état conservé. Détruire une opération démarrée mais incomplète viole le contrat et termine actuellement le programme. |

### État

```cpp
std::shared_ptr<detail::OperationState<T>> state;
```

Possède l’état partagé de l’opération pendant l’attente ; le type `detail` n’est pas un point d’extension public.

### Démarrage

```cpp
std::function<void(std::shared_ptr<detail::OperationState<T>>)> starter;
```

Démarre l’opération pendant `await_suspend` ; fonction appelable destinée à l’implémentation.

### Vérification de disponibilité

```cpp
bool await_ready() const noexcept;
```

Retourne `false` afin que `await_suspend` effectue l’enregistrement ; un achèvement immédiat peut néanmoins éviter une suspension durable.

### Suspension

```cpp
bool await_suspend(std::coroutine_handle<> h);
```

Enregistre une continuation, appelle le mécanisme de démarrage et fixe la décision de suspension ; `true` signifie suspendu.

### Reprise

```cpp
vix::Completion<T> await_resume();
```

Récupère une fois l’achèvement terminal à la reprise.

### Destructeur

```cpp
~Awaiter();
```

Abandonne l’état conservé. Détruire une opération démarrée mais incomplète viole le contrat et termine actuellement le programme.

## Contrat de suspension

`await_suspend()` peut démarrer l’opération et la terminer avant que la suspension soit fixée. La machine à états arbitre un seul achèvement terminal. Détruire un awaiter démarré mais incomplet viole le contrat et termine le programme dans l’implémentation actuelle ; après l’achèvement terminal, une continuation en file devenue inutile peut être retirée. Conservez la trame de la coroutine et les tampons empruntés jusqu’à l’observation de l’achèvement.


## Exemple

Dans une coroutine qui conserve `buffer` jusqu’à la fin de l’attente :

```cpp
auto completion = co_await connection.receive(buffer);

if (completion.status() == vix::CompletionStatus::Success)
{
    const auto bytes_read = completion.value();
    // Process only bytes_read bytes from buffer.
}
```

L’expression `co_await` construit l’attendeur imbriqué. [Fournisseurs et progression](/docs/domains/network/providers-and-progress/) explique quand il démarre l’opération et comment sa progression est assurée.

## Code source

- [Operation.hpp: déclaration publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/include/vix/network/Operation.hpp#L497)
- [Engine.cpp : progression des opérations et arrêt](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Engine.cpp)

## Documentation associée

- [Concepts de Network](/docs/domains/network/ownership-and-concurrency/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
