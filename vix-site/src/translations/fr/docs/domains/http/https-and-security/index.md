## HTTPS et limites de sécurité {#https-and-security}

HTTPS transporte HTTP/1.1 sur une session TLS. `https_exchange()` requiert une `TlsClientConfig` explicite ; cette configuration doit contenir l’identité attendue du pair visé et une source d’autorités de certification de confiance. Network atteint un point de terminaison, TLS authentifie le serveur et protège les octets, puis HTTP échange les messages. Une connexion TCP ou un champ `Host` seul n’authentifie pas le pair. L’échec de la négociation TLS est terminal et ne provoque jamais de repli vers HTTP en clair.

Le client fournit une identité de référence indépendamment de l’adresse TCP et du champ HTTP `Host`. Pour un certificat local dont le Subject Alternative Name est `peer.example`, la configuration peut ajouter son autorité de certification de test jetable sans modifier le magasin de confiance de la machine :

```cpp
vix::tls::TlsClientOptions tls_options{};
tls_options.expected_peer = {vix::tls::PeerIdentityKind::dns_name, "peer.example"};
tls_options.ca_file = "local-ca.pem";

auto config = vix::tls::TlsClientConfig::create(tls_options);
if (!config)
{
    // Handle trust or configuration failure before preparing HTTP.
}
```

Le fichier de l’autorité de certification doit provenir d’une source à laquelle l’application fait confiance. Ce fragment configure la confiance ; il ne démarre pas de connexion et ne prouve pas qu’un futur pair a été authentifié. L’authentification n’est établie qu’après une négociation réussie avec l’identité attendue. Consultez [Configuration et confiance](/docs/domains/tls/#configuration-and-trust) pour la politique TLS précise.

`https_accept()` effectue l’admission TCP et la négociation TLS côté serveur avant de retourner une `HttpsServerSession` limitée à une requête. `https_handshake()` prend au contraire une `TcpConnection` déjà acceptée et appartenant au même fournisseur. Une préparation réussie transfère la propriété ; en cas d’échec de la préparation, la connexion reste à l’appelant. `https_handshake_persistent()` produit une session HTTP persistante séquentielle sur TLS authentifié. Côté serveur, TLS prouve au client qui vérifie le certificat que le serveur possède la clé correspondante ; cette configuration TLS publique n’authentifie pas les clients. HTTP `Authorization` n’est qu’une valeur de champ tant que l’application ne l’a pas validée et n’a pas décidé des permissions.

```text
client: endpoint -> TCP -> TLS chain and expected identity -> HTTP request/response
server: listener -> TCP accept -> TLS handshake -> HTTP request/response
```

Un échange HTTPS réussi peut fournir confidentialité et intégrité des enregistrements selon la politique TLS configurée, mais il ne valide pas les données applicatives, n’autorise pas les requêtes, n’empêche pas la journalisation de données sensibles et ne prouve pas qu’une application distante a terminé une transaction. L’arrêt TLS et l’achèvement du message HTTP sont des frontières distinctes. Une fermeture TCP inattendue avant la fin d’une réponse délimitée invalide l’échange. Après une réponse délimitée complète, le client HTTPS peut encore retourner cette réponse si le pair ferme ou réinitialise le transport pendant l’arrêt TLS ; cela ne prouve pas une fermeture authentifiée réciproque. Consultez le [contrat d’arrêt TLS](/docs/domains/tls/#shutdown-and-truncation) pour déterminer si la communication sécurisée s’est terminée correctement.

Le composant HTTP seul lie Network et Standard et peut être construit sans OpenSSL. Le SDK natif installé nomme les composants `HTTP` et `HTTPS` ; ce dernier compose les composants CMake conservés `HTTPSTLSExperimental`, `TLSExperimental` et OpenSSL. Seule une cible qui sélectionne HTTPS a besoin de cette dépendance. L’API publique n’expose ni sélection ALPN, ni HTTP/2, ni HTTP/3, et HTTP ne fournit aucune désactivation de la vérification du certificat. N’affaiblissez pas la vérification TLS pour faire réussir une requête HTTP.

### Code source {#https-and-security--source-code}

- [Déclarations publiques HTTP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): interfaces des messages, sessions, opérations et erreurs.
- [Déclarations HTTPS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp): interfaces de composition HTTP et TLS.
- [Analyseur et sérialiseur HTTP/1](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp): syntaxe sur le réseau, délimitation et validation.
- [API HTTP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): opérations ponctuelles et copies des messages.
- [Sessions persistantes](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): échanges séquentiels et traitement en flux.
- [API HTTPS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): composition avec un transport authentifié.

### Documentation associée {#https-and-security--related-documentation}

- [Présentation de HTTP](/docs/domains/http/)
- [Référence API de HTTP](/docs/reference/http/)
- [Délimitation et limites HTTP](/docs/domains/http/#framing-and-limits)
- [Domaine Network](/docs/domains/network/)
- [Modèle de sécurité TLS](/docs/domains/tls/#security-model)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)

### Spécifications et références externes {#https-and-security--specifications-and-external-references}

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/): sémantique des méthodes, statuts et champs.
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/): délimitation sur le réseau et comportement des connexions.
- [Mise en cache HTTP, RFC 9111](https://www.rfc-editor.org/info/rfc9111/): sémantique de la mise en cache ; Vix ne possède pas de moteur de cache.
- [Syntaxe des URI, RFC 3986](https://www.rfc-editor.org/info/rfc3986/): principes relatifs à la cible de requête.
