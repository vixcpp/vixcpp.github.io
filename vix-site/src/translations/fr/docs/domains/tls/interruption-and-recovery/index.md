## Interruption et reprise des opérations TLS {#interruption-and-recovery}

Une opération peut se terminer avec succès, par un échec TLS ou Network, ou par un achèvement annulé. Une échéance est une limite monotone vérifiée pendant la progression ; son échec terminal utilise [`timed_out`](/docs/reference/network/errors/timed_out/) de Network, et non une identité TLS propre. Une demande d’annulation peut perdre la course face à une réussite ou à un échec. Ni l’annulation ni l’expiration ne retirent les données déjà transmises au transport.

L’objet Network [`Operation<T>`](/docs/reference/network/types/operation/) retourné par chaque méthode TLS est différé. Sa construction ne démarre pas les entrées et sorties. Exécutez-le avec [`run()`](/docs/reference/network/functions/run/) ou une coroutine possédée correctement, examinez le [`Result<Completion<T>>`](/docs/reference/standard/types/result/) extérieur, puis le [`Completion<T>`](/docs/reference/standard/types/completion/) intérieur. Un échec extérieur concerne l’exécution de l’opération ou l’utilisation du fournisseur ; un achèvement intérieur en échec porte l’erreur terminale de l’opération. L’état intérieur `Cancelled` ne possède pas d’identité d’erreur TLS.

### Décisions de reprise {#interruption-and-recovery--recovery-decisions}

| Opération et phase | Effets possibles avant l’achèvement terminal | Décision de reprise |
| --- | --- | --- |
| Négociation avant l’entrée dans le moteur TLS | Aucun octet de négociation de cet essai n’est entré dans le moteur. | Une interruption établie avant cette entrée peut laisser le canal réutilisable. L’API publique n’expose pas la phase ; en cas d’incertitude, retirez le canal. |
| Négociation après l’entrée dans le moteur | Des octets de négociation peuvent avoir traversé TCP. | Échec, annulation ou expiration invalident le canal. Établissez une nouvelle connexion TCP pour réessayer. |
| Réception avant ou pendant l’analyse | Des données chiffrées et déchiffrées peuvent être conservées en interne ; une trame applicative incomplète reste à gérer par l’application. | Une interruption récupérable peut conserver l’état de l’analyseur. Vérifiez l’issue terminale avant une nouvelle réception ; un échec du protocole ou du transport invalide le canal. |
| Envoi avant l’entrée dans le moteur | Aucune donnée en clair de cet appel n’est entrée dans TLS. | Le canal peut rester utilisable en l’absence d’autre échec. Ne déduisez pas cette phase d’un échec générique. |
| Envoi après l’entrée dans le moteur | Une partie du texte en clair peut avoir été consommée ; Network peut avoir accepté des données chiffrées. Le résultat public ne donne pas de nombre partiel. | L’interruption invalide prudemment le canal. Un renvoi aveugle peut dupliquer des effets applicatifs. |
| Fermeture à toute étape | L’alerte locale `close_notify` peut déjà être envoyée tandis que l’alerte distante manque. | Toute issue terminale retire le canal. Seule la réussite établit le résultat public de fermeture bidirectionnelle. |
| Échec du transport ou `close()` abortif | TCP peut avoir livré un préfixe ; aucune fermeture authentifiée n’est établie. | Libérez le canal et considérez l’issue applicative comme incertaine, sauf preuve apportée par le protocole applicatif. |

Les tampons empruntés pour l’envoi et la réception doivent rester valides jusqu’à **l’achèvement terminal**, même lorsque l’annulation est demandée et que les opérations Network enfants se terminent. Ne les libérez pas et ne les réallouez pas après le simple appel à [`CancellationSource::request_cancel()`](/docs/reference/standard/types/cancellationsource/#request-cancel). Un fournisseur coopératif doit être interrogé sur son thread propriétaire pour observer annulations et échéances. Celles-ci ne garantissent pas une réponse en temps réel dur.

Pour les requêtes avec effets de bord, définissez un identifiant de transaction ou un accusé de réception applicatif avant de réessayer. Une erreur TLS décrit l’issue du transport sécurisé ; elle ne peut pas déterminer si l’application distante a validé un changement.

### Code source {#interruption-and-recovery--source-code}

- [Déclarations publiques des opérations TLS](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/TlsChannel.hpp).
- [Progression et retrait du canal](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/PrivateChannel.cpp).

### Documentation associée {#interruption-and-recovery--related-documentation}

- [Annulation et échéances](/docs/domains/tls/#cancellation-and-deadlines)
- [Négociation et cycle de vie](/docs/domains/tls/#handshake-and-lifecycle)
- [Propriété et concurrence](/docs/domains/tls/#ownership-and-concurrency)
- [Issues des opérations Network](/docs/domains/network/#operation-outcomes)

### Spécifications et références externes {#interruption-and-recovery--specifications-and-external-references}

- [TLS 1.3, RFC 9846](https://www.rfc-editor.org/info/rfc9846/)
