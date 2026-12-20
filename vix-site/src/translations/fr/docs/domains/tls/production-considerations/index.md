# Considérations et limites de production

Un programme TLS de longue durée nécessite une politique explicite pour les ancres de confiance, le renouvellement des certificats, l’accès aux clés privées, les échéances de négociation et d’entrées et sorties, le nombre de sessions, la mémoire, les fermetures inattendues et le signalement des erreurs. L’API publique actuelle ne recharge pas les contextes à chaud, ne renouvelle ni les certificats ni les clés automatiquement, n’impose pas de limite globale de sessions, ne réessaie pas les échanges et ne se reconnecte pas. Recréez la configuration et de nouveaux canaux lorsque la confiance ou les identifiants changent ; les sessions établies conservent leur contexte d’origine et leur état négocié.

Une négociation consomme du processeur, de la mémoire et de la capacité de transport avant la fin de l’authentification ou de l’autorisation applicative. Fixez des limites d’admission hors de TLS, utilisez des échéances adaptées à l’application et fermez les canaux en échec. Le pilote utilise des zones de préparation internes bornées et limite à 32 KiB les données en clair envoyées par appel, mais la mémoire totale croît avec les sessions concurrentes et les tampons de l’application. Le traitement des certificats par OpenSSL possède aussi des limites propres au fournisseur et à la configuration. Un test réussi n’établit aucune borne universelle de mémoire ou de latence.

Le client n’authentifie un serveur que si l’identité attendue et la politique de confiance sont correctes. Le serveur n’authentifie pas les clients par cette API. La vérification des périodes de validité des certificats dépend de l’horloge de l’hôte ; cette API ne configure pas les vérifications CRL/OCSP. Elle n’expose ni ALPN, ni suites ou groupes cryptographiques personnalisés, ni contrôle de reprise de session, ni données précoces TLS 1.3. Leur éventuelle prise en charge par le fournisseur ne constitue pas une capacité publique de Vix. L’application reste responsable de l’autorisation, de la délimitation, des comportements sensibles au rejeu, du traitement des données en clair et de la journalisation sûre.

Le composant est implémenté et installé dans le SDK Linux testé, mais ces tests locaux ne constituent ni un audit de sécurité indépendant, ni une validation FIPS, ni une certification, ni une qualification générale pour la production. Évaluez les contrats documentés selon votre modèle de menace et votre plateforme. Maintenez Vix, OpenSSL et le matériel de confiance ; conservez les échecs d’authentification au lieu d’affaiblir la vérification pour réussir une connexion.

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
