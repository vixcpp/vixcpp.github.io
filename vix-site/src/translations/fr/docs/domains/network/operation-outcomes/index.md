# Issues des opérations et progression partielle

Une opération Network utilisée avec `run()` comporte deux niveaux d’issue : le `Result` extérieur indique si l’exécuteur a pu observer l’opération, tandis que l’[`Completion<T>`](/docs/reference/standard/types/completion/) intérieur indique si l’opération Network a réussi, échoué ou été annulée. Le code coroutine obtient le même achèvement par `co_await`. Vérifiez la valeur extérieure avant de lire l’achèvement. Les erreurs Network sont des identités `vix.network` à l’exécution, pas des codes de diagnostic du Toolchain.

| Limite | Valeur observable | Ce qu’elle établit |
| --- | --- | --- |
| Construction d’une adresse ou d’un point de terminaison | `Result<Address>` ou `Result<Endpoint>` | La valeur numérique a passé la validation. Aucune ressource réseau n’existe. |
| Création du fournisseur, `listen`, `close`, `shutdown` | `Result<T>` | Une opération synchrone de préparation ou de cycle de vie a abouti ou retourné une erreur. |
| `run(provider, Operation<T>)` | `Result<Completion<T>>` | L’admission et l’observation par l’exécuteur ont réussi ; examinez séparément l’achèvement. |
| `co_await Operation<T>` | `Completion<T>` | Une opération asynchrone a atteint une issue terminale ; vérifiez son état avant d’accéder à la valeur ou à l’erreur. |
| `receive()` réussi | `Completion<size_t>` | Le nombre exact d’octets retourné a été écrit dans la vue fournie ; zéro signifie la fin de fichier uniquement pour une vue non vide. |
| `send()` réussi | `Completion<void>` | Le socket local a accepté tous les octets fournis, sans garantie de traitement distant. |

Lorsque cela est pris en charge, les erreurs natives de socket sont classées sous `connection_refused`, `connection_reset`, `network_unreachable`, `address_in_use` et d’autres identités de la [référence des erreurs](/docs/reference/network/errors/). Conservez l’`Error` et son contexte. Le texte et la classification des erreurs du système d’exploitation peuvent varier ; une opération réseau échouée n’émet pas automatiquement de diagnostic de la CLI.

Pour une connexion déjà établie sur `provider`, le tampon de réception doit rester valide jusqu’à l’observation de l’achèvement. Le nombre retourné désigne les octets que l’application peut examiner :

```cpp
std::array<std::byte, 1024> buffer{};
auto observed = vix::network::run(provider, connection.receive(buffer));
if (!observed || observed.value().status() != vix::CompletionStatus::Success)
{
    return;
}

const std::size_t count = observed.value().value();
// Inspect buffer[0] through buffer[count - 1] when count is nonzero.
// A zero count with this nonempty buffer indicates receive-side EOF.
```

Les branches d’erreur et d’annulation exigent chacune leur propre politique. `count` est un nombre d’octets, pas de messages applicatifs ; une réception partielle réussie ne prouve pas la fin du flux.

Si `send` se termine sans réussir, certains octets peuvent déjà avoir franchi la limite du socket local. L’achèvement ne contient aucun nombre d’octets pour cette progression partielle. Une réception échouée peut aussi avoir interagi avec le socket ; ne traitez pas une nouvelle tentative générique comme une transaction. Le protocole applicatif détermine si et comment une requête peut être répétée.

## Cycle de vie d’une opération

```text
create Operation<T> --move into run()/co_await--> start
                                               |
                          native progress, cancellation or deadline
                                               |
                               one terminal Completion<T>
                                               |
                              observe, then release borrowed memory
```

La création d’une opération ne démarre pas l’action sur le socket. Le démarrage peut s’achever immédiatement : la suspension d’une coroutine n’est donc pas garantie. Une opération démarrée n’a qu’un consommateur et doit atteindre un achèvement terminal avant la destruction de la trame de sa coroutine en attente. L’achèvement rapporte l’issue terminale retenue, pas l’historique complet des étapes intermédiaires du socket. Si un fournisseur cesse de progresser, ni une échéance expirée ni une demande d’annulation ne libèrent à elles seules les tampons empruntés.

| État | Signification | Action suivante |
| --- | --- | --- |
| `Success` | L’opération a atteint sa limite de réussite. Pour `send`, tous les octets fournis ont été acceptés localement ; pour `receive`, examinez le nombre retourné. | Poursuivez selon le protocole applicatif. |
| `Failure` | Examinez l’`Error` contenue, comme [`timed_out`](/docs/reference/network/errors/timed_out/) ou une erreur native classée. | Déterminez si la ressource reste utile ; ne supposez pas qu’une nouvelle tentative est sans effet. |
| `Cancelled` | Une demande d’annulation a remporté l’arbitrage de l’issue terminale. | Observez l’achèvement avant de réutiliser les tampons ; les octets déjà acceptés ne sont pas retirés. |

## Code source

- [Déclarations publiques du fournisseur et des opérations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Provider.hpp): lancement, progression et exécution synchrone.
- [Déclarations des connexions TCP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/TcpConnection.hpp): transfert des flux et fermeture.
- [Implémentation de Network](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp): comportement des connexions, sockets d’écoute et opérations.
- [Implémentation du moteur](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp): disponibilité, échéances, continuations et arrêt.

## Documentation associée

- [Présentation de Network](/docs/domains/network/)
- [Référence API de Network](/docs/reference/network/)
- [Standard de Vix](/docs/standard/)
- [Domaine Concurrency](/docs/domains/concurrency/)
- [Plateformes prises en charge](/docs/domains/network/platform-support/)
- [Diagnostics](/docs/diagnostics/)
