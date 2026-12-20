# Annulation et échéances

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

Ce fragment requiert `<vix/Deadline.hpp>`, `<vix/Duration.hpp>`, `<vix/network/Provider.hpp>` et `<vix/tls/TlsChannel.hpp>`. Sa syntaxe a été vérifiée avec le SDK installé. Une négociation échouée ou annulée exige la décision de cycle de vie décrite dans [Négociation et cycle de vie du canal](/docs/domains/tls/handshake-and-lifecycle/).

L’application doit définir des échéances propres aux opérations selon son protocole, ne pas traiter une expiration comme un accusé de réception du pair et coordonner l’annulation avec sa propre séquence d’arrêt. Les courses temporelles peuvent faire prévaloir un résultat natif, l’annulation ou l’échéance. Une annulation observée ne prouve pas que le pair n’a reçu aucune donnée.

## Code source

- [Déclarations de configuration TLS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsConfig.hpp): options client et serveur et handles de contexte.
- [Déclarations du canal TLS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsChannel.hpp): association au transport et opérations sur les flux sécurisés.
- [Implémentation de la configuration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/TlsConfig.cpp): validation, chargement de la confiance, limites de version et configuration du contexte OpenSSL.
- [Implémentation du canal](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/PrivateChannel.cpp): orchestration de la négociation, des entrées et sorties, de l’annulation et de l’arrêt.
- [Pilote OpenSSL](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/OpenSslDriver.cpp): appels au fournisseur et classification des vérifications.

## Documentation associée

- [Présentation de TLS](/docs/domains/tls/)
- [Référence API de TLS](/docs/reference/tls/)
- [Domaine Network](/docs/domains/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
- [Diagnostics](/docs/diagnostics/)

## Spécifications et références externes

- [TLS 1.3, RFC 9846](https://www.rfc-editor.org/info/rfc9846/): spécification actuelle de TLS 1.3 ; elle remplace les RFC 8446 et 5246.
- [Identité du service dans TLS, RFC 9525](https://www.rfc-editor.org/info/rfc9525/): concepts d’identité ; Vix expose une politique DNS/IP plus restreinte.
- [Documentation OpenSSL 3.5](https://docs.openssl.org/3.5/): comportement du fournisseur. Vix n’expose que la configuration décrite ici.
