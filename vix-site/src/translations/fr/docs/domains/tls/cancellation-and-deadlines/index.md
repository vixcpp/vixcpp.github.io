## Annulation et échéances {#cancellation-and-deadlines}

Chaque opération publique du canal accepte des [`network::OperationOptions`](/docs/reference/network/types/operationoptions/) : un jeton d’annulation Standard et une échéance monotone facultative. L’opération reste paresseuse jusqu’à son démarrage. Une demande d’annulation qui l’emporte produit un achèvement `Cancelled` ; une expiration produit `Failure` avec l’identité Network [`timed_out`](/docs/reference/network/errors/timed_out/). L’annulation est une demande observée pendant la progression du fournisseur, pas une terminaison forcée d’un thread ou d’un processus. Un fournisseur coopératif doit être interrogé pour l’observer.

| Opération | Interruption après progression du protocole | Règle de réutilisation |
| --- | --- | --- |
| Négociation | Des enregistrements partiels de négociation peuvent déjà avoir traversé Network. | Après l’entrée dans le moteur, un échec, une annulation ou une expiration invalide le canal. |
| Réception | Le pilote peut conserver des données chiffrées et un état d’analyse si l’interruption survient à un point récupérable. | Un achèvement terminal libère la vue de sortie empruntée ; examinez le résultat avant de poursuivre. Un échec du transport ou du protocole invalide le canal. |
| Envoi | Les données en clair peuvent déjà être entrées dans OpenSSL et les données chiffrées avoir atteint Network. | Après l’entrée dans le moteur, une interruption invalide le canal par prudence ; ne renvoyez jamais aveuglément le même message applicatif. |
| Arrêt | Un `close_notify` peut déjà avoir été envoyé avant l’interruption. | Tout résultat terminal d’arrêt libère le canal ; ne le réessayez pas comme un flux ouvert. |

Une échéance s’applique à toute l’opération publique et se transmet au travail Network enfant. Attente, planification, traitement TLS et progression du transport consomment le même temps restant. Aucune latence exacte de réveil n’est promise. L’achèvement terminal parent suit la libération du travail enfant qu’il possède ; c’est seulement alors que la mémoire d’entrée ou de sortie empruntée peut être récupérée. Une échéance expirée ne peut pas annuler les octets ou alertes déjà transmis.

Avec un `provider` et un `channel` existants, définissez une échéance avant de démarrer la négociation. `run()` fait progresser l’opération paresseuse et retourne son achèvement dans un `Result` ; examinez les deux niveaux avant d’utiliser le canal pour des données applicatives.

```cpp
vix::network::OperationOptions options;
options.deadline = vix::Deadline::after(vix::Duration::milliseconds(5000));

auto outcome = vix::network::run(provider, channel.handshake(options));
```

Ce fragment requiert `<vix/Deadline.hpp>`, `<vix/Duration.hpp>`, `<vix/network/Provider.hpp>` et `<vix/tls/TlsChannel.hpp>`. Sa syntaxe a été vérifiée avec le SDK installé. Une négociation échouée ou annulée exige la décision de cycle de vie décrite dans [Négociation et cycle de vie du canal](/docs/domains/tls/#handshake-and-lifecycle).

L’application doit définir des échéances propres aux opérations selon son protocole, ne pas traiter une expiration comme un accusé de réception du pair et coordonner l’annulation avec sa propre séquence d’arrêt. Les courses temporelles peuvent faire prévaloir un résultat natif, l’annulation ou l’échéance. Une annulation observée ne prouve pas que le pair n’a reçu aucune donnée.

### Code source {#cancellation-and-deadlines--source-code}

- [PrivateChannel.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/PrivateChannel.cpp)

### Documentation associée {#cancellation-and-deadlines--related-documentation}

- [Interruption and recovery](/docs/domains/tls/#interruption-and-recovery)

### Spécifications et références externes {#cancellation-and-deadlines--specifications-and-external-references}

- [RFC 9846](https://www.rfc-editor.org/info/rfc9846/)
