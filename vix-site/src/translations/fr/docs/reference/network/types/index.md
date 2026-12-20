# Types Network

- [`vix::network::Address`](/docs/reference/network/types/address/) : valeur d’adresse numérique IPv4 ou IPv6. Son analyse ne résout pas les noms, n’ouvre pas de socket et ne contacte pas de pair.
- [`vix::network::Endpoint`](/docs/reference/network/types/endpoint/) : valeur associant une `Address` à un port TCP sur 16 bits ; sa construction n’effectue aucune E/S réseau.
- [`vix::network::OperationOptions`](/docs/reference/network/types/operationoptions/) : options agrégées appliquées à une opération asynchrone au démarrage.
- [`vix::network::Operation<T>`](/docs/reference/network/types/operation/) : modèle d’opération asynchrone paresseuse, déplaçable mais non copiable et à consommateur unique. `T` est la valeur de l’achèvement réussi ; `void` est pris en charge.
- [`vix::network::Operation<T>::Awaiter`](/docs/reference/network/types/operation-awaiter/) : type public imbriqué `Operation<T>::Awaiter` utilisé par le protocole des coroutines. Le code applicatif utilise normalement `co_await` au lieu de le construire.
- [`vix::network::Provider`](/docs/reference/network/types/provider/) : handle propriétaire du moteur Network. Les modes d’arrière-plan et coopératif ont des exigences différentes de progression et de threads.
- [`vix::network::ListenOptions`](/docs/reference/network/types/listenoptions/) : configuration agrégée du socket d’écoute comportant un champ public pour la taille de file demandée.
- [`vix::network::TcpListener`](/docs/reference/network/types/tcplistener/) : propriétaire déplaçable mais non copiable d’un socket d’écoute TCP associé ; les connexions acceptées ont une propriété indépendante.
- [`vix::network::TcpConnection`](/docs/reference/network/types/tcpconnection/) : propriétaire déplaçable mais non copiable d’une connexion TCP en flux d’octets. Une réception et un envoi peuvent être actifs simultanément.

## Code source

- [Provider.hpp: déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Provider.hpp)
- [Network.cpp : implémentation des opérations publiques](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp)
- [Engine.cpp : progression des opérations et arrêt](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp)

## Documentation associée

- [Concepts de Network](/docs/domains/network/)
- [Fournisseurs et progression](/docs/domains/network/providers-and-progress/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
