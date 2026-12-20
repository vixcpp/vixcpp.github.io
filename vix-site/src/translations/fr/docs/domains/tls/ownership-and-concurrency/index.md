# Propriété, durée de vie et concurrence

`TlsClientConfig` et `TlsServerConfig` sont des handles copiables vers un état de contexte OpenSSL immuable et partagé. Leurs chaînes d’options sont consommées lors de la construction par la fabrique. Un canal conserve le contexte nécessaire ; modifier ensuite un fichier de certificat n’actualise ni un contexte ni une session existants. Un `TlsChannel` est seulement déplaçable et possède exclusivement un transport TCP. Déplacer le canal transfère son handle public, tandis que les opérations démarrées conservent leur état interne. Un canal déplacé peut être détruit, affecté ou fermé ; n’appelez pas `handshake`, `receive`, `send` ou `shutdown` dessus.

`TlsChannel::create_client` et `create_server` acceptent une `TcpConnection` temporaire. Après une prise de propriété réussie, la connexion Network d’origine n’est plus disponible pour les opérations ordinaires d’envoi, de réception ou de fermeture. Le canal et ses opérations démarrées possèdent le bail du transport jusqu’à sa libération. Le fournisseur Network doit leur survivre. Un échec de construction retourne une erreur ; ne supposez pas qu’un argument déplacé reste une connexion en clair utilisable après une tentative de prise de propriété.

| Objet partagé | Chevauchement pris en charge | Responsabilité de l’appelant |
| --- | --- | --- |
| Un canal | Une réception et un envoi logiques peuvent être actifs simultanément après la négociation. | Ne chevauchez ni deux réceptions ni deux envois. Vérifiez [`operation_conflict`](/docs/reference/tls/errors/operation_conflict/) et coordonnez les accès. |
| Négociation et arrêt | Ces phases du cycle de vie sont exclusives. | Ne démarrez pas les entrées et sorties sur le flux pendant l’une de ces phases. |
| Vues d’entrée et de sortie | Empruntées jusqu’à l’achèvement terminal. | Ne modifiez pas les octets envoyés et n’accédez pas simultanément à la mémoire de réception tant qu’une opération peut les utiliser. |
| Handles de configuration | État de contexte immuable et partagé. | Partagez les handles indépendamment ; ne modifiez pas les fichiers de secrets externes en espérant changer des sessions actives. |
| Fournisseur coopératif | La progression dépend du thread propriétaire. | Appelez le canal et libérez-le sur le thread propriétaire du fournisseur. |

Le pilote OpenSSL sérialise les entrées dans une session ; cela ne rend pas l’état applicatif arbitraire sûr entre threads. Des canaux indépendants peuvent progresser séparément, sous réserve des ressources du fournisseur et d’OpenSSL. Le même canal ne doit pas être déplacé ou détruit pendant qu’un autre thread appelle son handle public sans synchronisation applicative. L’achèvement et la libération du fournisseur peuvent se produire à des tours différents ; après un arrêt réussi du canal, l’arrêt du fournisseur peut encore retourner brièvement [`provider_in_use`](/docs/reference/network/errors/provider_in_use/) jusqu’au retrait des dépendances. Utilisez une politique de nettoyage bornée et conservez les erreurs. Ne tournez pas indéfiniment et ne détruisez pas un fournisseur avec des opérations actives.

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
