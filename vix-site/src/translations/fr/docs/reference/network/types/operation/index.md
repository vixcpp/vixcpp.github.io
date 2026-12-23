# vix::network::Operation<T>

**En-tête :** `<vix/network/Operation.hpp>` · **Espace de noms :** `vix::network`

Modèle d’opération asynchrone paresseuse, déplaçable mais non copiable et à consommateur unique. `T` est la valeur de l’achèvement réussi ; `void` est pris en charge.

## Déclaration publique et membres

Extrait de l’interface publique ; les corps en ligne et l’état privé sont omis. L’[`Awaiter`](/docs/reference/network/types/operation-awaiter/) imbriqué possède sa propre page de référence.

```cpp
template <class T>
class Operation
{
public:
    Operation(Operation &&) noexcept = default;
    Operation(const Operation &) = delete;
    Operation &operator=(Operation &&) = delete;
    Operation &operator=(const Operation &) = delete;

    struct Awaiter
    {
        std::shared_ptr<detail::OperationState<T>> state;
        std::function<void(std::shared_ptr<detail::OperationState<T>>)> starter;

        bool await_ready() const noexcept;
        bool await_suspend(std::coroutine_handle<>);
        vix::Completion<T> await_resume();
        ~Awaiter();
    };

    Awaiter operator co_await() &&;
    Awaiter operator co_await() & = delete;
};
```

`T` est le type du résultat réussi de l’opération ; `void` est pris en charge. Les champs de type `detail` de l’awaiter imbriqué sont publics pour le mécanisme des coroutines, et non pour servir de points d’extension stables du transport.

| Membre | Contrat observable |
| --- | --- |
| [`Operation(Operation &&) noexcept = default`](#move-constructor) | Transfère l’état de l’opération et son mécanisme de démarrage ; la source ne doit pas être consommée à nouveau. |
| [`Operation(const Operation &) = delete`](#copy-constructor) | La copie n’est pas disponible ; une opération n’a qu’un propriétaire consommateur. |
| [`Operation &operator=(Operation &&) = delete`](#move-assignment) | L’affectation par déplacement n’est pas disponible. |
| [`Operation &operator=(const Operation &) = delete`](#copy-assignment) | L’affectation par copie n’est pas disponible. |
| [`Awaiter operator co_await() &&`](#co-await-rvalue) | Consomme une opération rvalue, enregistre la coroutine en attente et démarre l’opération. |
| [`Awaiter operator co_await() & = delete`](#co-await-lvalue) | Une opération lvalue ne peut pas être attendue directement ; déplacez une opération conservée explicitement au moment de sa consommation. |

### Constructeur de déplacement

```cpp
Operation(Operation &&) noexcept = default;
```

Transfère l’état de l’opération et son mécanisme de démarrage ; la source ne doit pas être consommée à nouveau.

### Constructeur de copie

```cpp
Operation(const Operation &) = delete;
```

La copie n’est pas disponible ; une opération n’a qu’un propriétaire consommateur.

### Affectation par déplacement

```cpp
Operation &operator=(Operation &&) = delete;
```

L’affectation par déplacement n’est pas disponible.

### Affectation par copie

```cpp
Operation &operator=(const Operation &) = delete;
```

L’affectation par copie n’est pas disponible.

### Co await rvalue

```cpp
Awaiter operator co_await() &&;
```

Consomme une opération rvalue, enregistre la coroutine en attente et démarre l’opération.

### Co await lvalue

```cpp
Awaiter operator co_await() & = delete;
```

Une opération lvalue ne peut pas être attendue directement ; déplacez une opération conservée explicitement au moment de sa consommation.

## Contrat de consommation et de durée de vie

La création est paresseuse. Une valeur temporaire peut être passée à `run()` ou attendue par une coroutine ; une lvalue exige un déplacement explicite. L’opération n’a qu’un consommateur et produit un seul `Completion<T>` terminal. Un awaiter démarré mais incomplet et ses tampons empruntés doivent rester valides. L’achèvement peut survenir pendant le démarrage : l’attente n’entraîne donc pas nécessairement une suspension durable. `Operation` ne possède pas les octets d’envoi ou de réception de l’appelant.


## Exemple

Une opération conservée explicitement est consommée une seule fois comme rvalue :

```cpp
auto operation = provider.connect(endpoint);
auto observed = vix::network::run(provider, std::move(operation));
```

Ici, `provider` et `endpoint` sont des objets Network existants ; le fragment requiert `<utility>`. Vérifiez le `Result` externe et le `Completion` interne avant d’utiliser une connexion. [L’échange en boucle locale](/docs/domains/network/getting-started/) shows the complete program.

## Code source

- [Operation.hpp : définition publique du modèle](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/include/vix/network/Operation.hpp#L437)
- [Engine.cpp : progression et achèvement des opérations](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Engine.cpp)

## Documentation associée

- [Concepts de Network](/docs/domains/network/providers-and-progress/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
