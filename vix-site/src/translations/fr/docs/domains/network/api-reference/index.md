# Référence API

La [référence des symboles Network](/docs/reference/network/) présente les valeurs et ressources publiques, leurs opérations, le modèle `run()`, l’énumération des familles d’adresses et les 21 identités d’erreur `vix.network`. `Endpoint.hpp` est un autre en-tête d’inclusion pour les déclarations d’`Address.hpp` ; les types internes du moteur, du réacteur et des emprunts de transport ne sont pas des points d’extension publics.

| Contrat | Points d’entrée publics |
| --- | --- |
| Valeurs des points de terminaison numériques | [`Address`](/docs/reference/network/types/address/), [`Endpoint`](/docs/reference/network/types/endpoint/), [`AddressFamily`](/docs/reference/network/enums/addressfamily/) |
| Progression et propriété des opérations | [`Provider`](/docs/reference/network/types/provider/), [`Operation<T>`](/docs/reference/network/types/operation/), [`OperationOptions`](/docs/reference/network/types/operationoptions/), [`run()`](/docs/reference/network/functions/run/) |
| Ressources TCP | [`TcpListener`](/docs/reference/network/types/tcplistener/), [`ListenOptions`](/docs/reference/network/types/listenoptions/), [`TcpConnection`](/docs/reference/network/types/tcpconnection/) |
| Échecs | [Identités d’erreur Network](/docs/reference/network/errors/) |

La référence est liée à la révision source `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`. Les exemples complets ont été compilés et exécutés avec la version de la CLI installée indiquée dans la [présentation](/docs/domains/network/).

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
