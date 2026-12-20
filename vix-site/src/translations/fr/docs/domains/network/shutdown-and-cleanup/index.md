# Arrêt et nettoyage

[`TcpConnection::shutdown_write()`](/docs/reference/network/types/tcpconnection/#shutdown-write) demande une fermeture TCP dans le sens de l’envoi local. Un envoi ultérieur échoue avec [`write_shutdown`](/docs/reference/network/errors/write_shutdown/) ; la réception reste disponible. Le pair peut observer la fin du flux après avoir consommé les octets en file. Une fermeture partielle réussie ne prouve pas que l’application distante a traité ces octets. Répéter l’appel sur une connexion ouverte dont l’écriture a déjà été arrêtée réussit ; un envoi actif l’empêche avec `operation_in_progress`.

[`TcpConnection::close()`](/docs/reference/network/types/tcpconnection/#close) libère la ressource de connexion native et rend les deux sens indisponibles. Il refuse tant qu’un envoi ou une réception reste actif ; il ne sert pas de raccourci d’annulation. Une nouvelle fermeture réussit, sauf si une erreur native de fermeture a été conservée : celle-ci est alors retournée à nouveau. Le nettoyage par destructeur ne peut pas rapporter les erreurs de fermeture. `TcpListener::close()` rejette de même une acceptation active, arrête les nouvelles acceptations et laisse les connexions déjà acceptées utilisables indépendamment.

[`Provider::shutdown()`](/docs/reference/network/types/provider/#shutdown) ne réussit qu’après l’issue terminale des opérations et la fermeture des sockets d’écoute et connexions dépendants, ou la libération de leurs emprunts. L’implémentation actuelle retourne [`provider_in_use`](/docs/reference/network/errors/provider_in_use/) tant que des dépendances subsistent. Elle ne les annule pas pour l’appelant. L’arrêt d’un fournisseur coopératif doit avoir lieu sur son thread propriétaire, en dehors d’un tour de progression. Le destructeur d’un `Provider` ayant encore des dépendances actives emprunte le chemin de faute de contrat de l’implémentation ; fermez et observez explicitement les ressources.

| Action | Effet local | Observation du pair |
| --- | --- | --- |
| `shutdown_write()` | Aucun autre envoi local n’est permis ; la réception reste disponible. | La fin du flux peut être observée après consommation des octets en file. |
| `TcpConnection::close()` | Libère le socket local lorsqu’aucune opération n’est active. | Les E/S ultérieures du pair déterminent ce qu’il peut observer ; aucun acquittement applicatif n’est implicite. |
| `TcpListener::close()` | Arrête les nouvelles acceptations locales. | Les connexions déjà acceptées restent distinctes. |
| `Provider::shutdown()` | Libère le moteur après disparition de toutes les ressources dépendantes. | N’envoie aucun message d’achèvement applicatif. |

```text
finish/observe operations -> close each connection and listener -> Provider::shutdown()
```

La destruction d’un handle C++ et l’observation d’une fermeture distante sont deux événements distincts. Une fermeture locale libère sa ressource système, mais ne prouve ni la réception distante, ni le traitement applicatif, ni l’arrêt du pair. Si la fermeture ou l’arrêt explicite échoue, conservez l’erreur et déterminez comment l’application retirera les ressources restantes.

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
