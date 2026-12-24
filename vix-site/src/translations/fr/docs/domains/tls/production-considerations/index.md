## Considérations et limites de production {#production-considerations}

Un programme TLS de longue durée nécessite une politique explicite pour les ancres de confiance, le renouvellement des certificats, l’accès aux clés privées, les échéances de négociation et d’entrées et sorties, le nombre de sessions, la mémoire, les fermetures inattendues et le signalement des erreurs. L’API publique actuelle ne recharge pas les contextes à chaud, ne renouvelle ni les certificats ni les clés automatiquement, n’impose pas de limite globale de sessions, ne réessaie pas les échanges et ne se reconnecte pas. Recréez la configuration et de nouveaux canaux lorsque la confiance ou les identifiants changent ; les sessions établies conservent leur contexte d’origine et leur état négocié.

Une négociation consomme du processeur, de la mémoire et de la capacité de transport avant la fin de l’authentification ou de l’autorisation applicative. Fixez des limites d’admission hors de TLS, utilisez des échéances adaptées à l’application et fermez les canaux en échec. Le pilote utilise des zones de préparation internes bornées et limite à 32 KiB les données en clair envoyées par appel, mais la mémoire totale croît avec les sessions concurrentes et les tampons de l’application. Le traitement des certificats par OpenSSL possède aussi des limites propres au fournisseur et à la configuration. Un test réussi n’établit aucune borne universelle de mémoire ou de latence.

Le client n’authentifie un serveur que si l’identité attendue et la politique de confiance sont correctes. Le serveur n’authentifie pas les clients par cette API. La vérification des périodes de validité des certificats dépend de l’horloge de l’hôte ; cette API ne configure pas les vérifications CRL/OCSP. Elle n’expose ni ALPN, ni suites ou groupes cryptographiques personnalisés, ni contrôle de reprise de session, ni données précoces TLS 1.3. Leur éventuelle prise en charge par le fournisseur ne constitue pas une capacité publique de Vix. L’application reste responsable de l’autorisation, de la délimitation, des comportements sensibles au rejeu, du traitement des données en clair et de la journalisation sûre.

Le composant est implémenté et installé dans le SDK Linux testé, mais ces tests locaux ne constituent ni un audit de sécurité indépendant, ni une validation FIPS, ni une certification, ni une qualification générale pour la production. Évaluez les contrats documentés selon votre modèle de menace et votre plateforme. Maintenez Vix, OpenSSL et le matériel de confiance ; conservez les échecs d’authentification au lieu d’affaiblir la vérification pour réussir une connexion.

### Code source {#production-considerations--source-code}

- [TlsConfig.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/TlsConfig.cpp)

### Documentation associée {#production-considerations--related-documentation}

- [Resources and performance](/docs/domains/tls/#resources-and-performance)

### Spécifications et références externes {#production-considerations--specifications-and-external-references}

- [RFC 9325](https://www.rfc-editor.org/info/rfc9325/)
