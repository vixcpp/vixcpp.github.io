## Considérations de production {#production-considerations}

Une application qui utilise HTTP en continu a besoin de limites d’admission, d’une propriété définie des connexions, de budgets de requête, d’échéances, d’annulation, d’observation des erreurs et d’une politique d’arrêt. L’objet public `Limits` borne le travail sur chaque message ; il ne borne ni le nombre de sessions, ni les gestionnaires applicatifs, ni les travailleurs du fournisseur, ni les négociations TLS, ni les tampons des sockets du noyau. Une connexion persistante peut retenir des ressources pendant l’inactivité d’un pair. Fournissez une échéance d’inactivité et fermez les sessions que l’application ne souhaite plus servir.

| Ressource ou politique | Contrat Vix | Décision de l’application |
| --- | --- | --- |
| Taille des messages | `Limits` restreint chaque message analysé ou sérialisé selon les périmètres documentés. | Choisir des limites adaptées au format d’entrée réel et borner l’ensemble des sessions. |
| Connexion inactive | Une réception persistante accepte une échéance d’inactivité facultative jusqu’au premier octet. | Déterminer combien de temps un pair inactif peut retenir une session et un transport. |
| Admission | Les opérations Network et HTTP peuvent échouer si la capacité du fournisseur ou du système est indisponible. | Limiter les acceptations, gestionnaires et négociations TLS simultanés. |
| Échange interrompu | Une erreur terminale ou une annulation n’annule ni les octets transmis ni les actions distantes. | Déterminer si la requête peut être réessayée selon la sémantique applicative. |
| Arrêt | Les sessions et les sockets d’écoute possèdent des ressources distinctes. | Arrêter les nouvelles admissions, terminer ou annuler le travail actif, puis libérer les ressources. |

La session serveur publique ordonne les opérations protocolaires, mais ne transmet pas les requêtes à un framework de gestionnaires et n’implémente ni l’autorisation, ni la limitation du débit, ni la mise en cache, ni les nouvelles tentatives. L’application doit valider les champs et corps non fiables, protéger les informations d’identification dans les journaux et en mémoire, et définir sa propre sémantique des méthodes et statuts. HTTP seul ne fournit ni confidentialité ni authentification du pair ; utilisez une configuration TLS explicite lorsque nécessaire. Même un TLS authentifié n’autorise pas une opération HTTP.

Une requête interrompue peut avoir des effets distants sans réponse complète. Les nouvelles tentatives relèvent de la politique applicative. Évitez de répéter aveuglément une opération après une expiration, une annulation ou une rupture de connexion. Utilisez un accusé de réception applicatif ou un mécanisme d’idempotence si le résultat doit être connu. La réussite de `send_response()` signifie que les octets sérialisés ont été acceptés selon le contrat de l’opération de transport ; elle ne prouve pas que le client les a traités.

Les échanges documentés sous Linux x86-64 n’établissent ni conformité complète au protocole, ni audit de sécurité, ni garantie de performance, ni qualification universelle pour la production. Réévaluez la prise en charge du fournisseur, la maintenance d’OpenSSL, la configuration de confiance, les limites de ressources et la politique d’échec pour chaque plateforme de déploiement.

### Code source {#production-considerations--source-code}

- [Déclarations publiques HTTP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): interfaces des messages, sessions, opérations et erreurs.
- [Déclarations HTTPS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp): interfaces de composition HTTP et TLS.
- [Analyseur et sérialiseur HTTP/1](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp): syntaxe sur le réseau, délimitation et validation.
- [API HTTP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): opérations ponctuelles et copies des messages.
- [Sessions persistantes](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): échanges séquentiels et traitement en flux.
- [API HTTPS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): composition avec un transport authentifié.

### Documentation associée {#production-considerations--related-documentation}

- [Présentation de HTTP](/docs/domains/http/)
- [Référence API de HTTP](/docs/reference/http/)
- [Délimitation et limites HTTP](/docs/domains/http/#framing-and-limits)
- [Domaine Network](/docs/domains/network/)
- [Modèle de sécurité TLS](/docs/domains/tls/#security-model)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)

### Spécifications et références externes {#production-considerations--specifications-and-external-references}

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/): sémantique des méthodes, statuts et champs.
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/): délimitation sur le réseau et comportement des connexions.
- [Mise en cache HTTP, RFC 9111](https://www.rfc-editor.org/info/rfc9111/): sémantique de la mise en cache ; Vix ne possède pas de moteur de cache.
- [Syntaxe des URI, RFC 3986](https://www.rfc-editor.org/info/rfc3986/): principes relatifs à la cible de requête.
