# Identités d’erreur Network

Ces 21 identités sont les erreurs publiques de Network à l’exécution : deux identités de validation d’adresse dans `Address.hpp` et 19 identités d’opération dans `Errors.hpp`. Elles peuvent être rapportées par un `Result` de préparation ou par un `Completion` asynchrone en échec. Un `Completion` peut aussi être annulé, tandis qu’une lecture TCP dans un tampon non vide peut réussir avec zéro octet à la fin ordinaire du flux.

| Identité | Portée |
| --- | --- |
| [`invalid_address`](/docs/reference/network/errors/invalid_address/) | Le texte IP numérique ou la portée IPv6 est invalide ; `Address::parse` ne résout pas les noms d’hôte. |
| [`invalid_port`](/docs/reference/network/errors/invalid_port/) | Le port du point de terminaison dépasse 65535, ou une connexion cible le port zéro. |
| [`resource_exhausted`](/docs/reference/network/errors/resource_exhausted/) | Un socket, réacteur, travailleur ou état d’opération associé n’a pas pu être alloué. |
| [`io_failure`](/docs/reference/network/errors/io_failure/) | Une opération réseau native ou du réacteur a échoué sans classification de transport plus précise. |
| [`close_failed`](/docs/reference/network/errors/close_failed/) | La fermeture native du socket a échoué. |
| [`provider_in_use`](/docs/reference/network/errors/provider_in_use/) | L’arrêt du fournisseur a trouvé des opérations ou emprunts de ressources encore actifs. |
| [`timed_out`](/docs/reference/network/errors/timed_out/) | Une échéance d’opération a expiré ou la couche native des sockets a rapporté une expiration. |
| [`provider_stopped`](/docs/reference/network/errors/provider_stopped/) | Une opération ou son exécuteur a été utilisé après l’arrêt du fournisseur ou la perte de son autorité sur le cycle de vie. |
| [`permission_denied`](/docs/reference/network/errors/permission_denied/) | Le système d’exploitation a refusé une action réseau. |
| [`address_unavailable`](/docs/reference/network/errors/address_unavailable/) | Une adresse locale sélectionnée ne peut pas être utilisée sur l’hôte. |
| [`unsupported`](/docs/reference/network/errors/unsupported/) | La plateforme ou le mode de fournisseur sélectionné n’implémente pas la capacité demandée. |
| [`connection_refused`](/docs/reference/network/errors/connection_refused/) | La cible a activement refusé l’établissement de la connexion. |
| [`connection_reset`](/docs/reference/network/errors/connection_reset/) | Le transport a été réinitialisé pendant la communication. |
| [`connection_aborted`](/docs/reference/network/errors/connection_aborted/) | Le transport natif a abandonné une connexion en attente ou active. |
| [`network_unreachable`](/docs/reference/network/errors/network_unreachable/) | Le système d’exploitation ne trouve aucune route vers le réseau cible. |
| [`host_unreachable`](/docs/reference/network/errors/host_unreachable/) | Le système d’exploitation rapporte que l’hôte sélectionné est inaccessible. |
| [`peer_closed`](/docs/reference/network/errors/peer_closed/) | Une opération utilise une connexion ou un socket d’écoute fermé, ou le transport natif rapporte une fermeture. |
| [`operation_in_progress`](/docs/reference/network/errors/operation_in_progress/) | Une opération entre en conflit avec une E/S active, l’affinité de thread, l’appel à `poll()` ou la réentrance de l’exécuteur. |
| [`write_shutdown`](/docs/reference/network/errors/write_shutdown/) | Un envoi démarre après l’arrêt local du sens d’écriture. |
| [`address_in_use`](/docs/reference/network/errors/address_in_use/) | Une association entre en conflit avec une adresse locale et un port existants. |
| [`transport_owned`](/docs/reference/network/errors/transport_owned/) | Un emprunt privé de transport de niveau supérieur possède la ressource TCP. |

Une identité d’erreur classe l’échec ; son message apporte le contexte propre à l’opération. Un envoi échoué ou une opération expirée peut avoir progressé partiellement. Consultez le contrat de l’opération concernée avant de décider de réessayer ou de libérer ses ressources.

## Exemple

Dans ce fragment, `completion` est le résultat d’une opération TCP attendue :

```cpp
if (completion.status() == vix::CompletionStatus::Failure)
{
    const vix::Error &error = completion.error();

    if (error.identity() == vix::network::timed_out)
    {
        // Account for possible partial progress before retrying.
    }
}
```

## Code source

- [Errors.hpp: déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Errors.hpp)
- [Address.hpp : identités de validation des adresses](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Address.hpp#L50)
- [Network.cpp : implémentation des opérations publiques](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp)
- [Engine.cpp : progression des opérations et arrêt](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp)

## Documentation associée

- [Concepts de Network](/docs/domains/network/operation-outcomes/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
