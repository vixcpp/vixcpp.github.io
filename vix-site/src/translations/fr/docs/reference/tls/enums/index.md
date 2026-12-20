# Énumérations TLS

`<vix/tls/TlsConfig.hpp>` déclare deux énumérations publiques. Elles configurent la vérification de l’identité côté client et la plage de versions du protocole acceptée par une configuration client ou serveur. Aucune des deux ne déclenche elle-même une négociation.

| Énumération | Utilisation |
| --- | --- |
| [`vix::tls::PeerIdentityKind`](/docs/reference/tls/enums/peeridentitykind/) | Choisit la vérification de l’identité du certificat par nom DNS ou adresse IP numérique. |
| [`vix::tls::TlsVersion`](/docs/reference/tls/enums/tlsversion/) | Définit les versions minimales et maximales autorisées du protocole TLS. |

Par exemple, un client attendant une identité de certificat par adresse IP peut choisir `PeerIdentityKind::ip_address`. Il doit aussi fournir cette adresse dans [`TlsClientOptions::expected_peer`](/docs/reference/tls/types/tlsclientoptions/).

## Code source

- [TlsConfig.hpp, lignes 17–27](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsConfig.hpp#L17-L27) déclare les deux énumérations.
- [TlsConfig.cpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/TlsConfig.cpp) valide les choix d’identité et transmet les limites de version au fournisseur.

## Documentation associée

- [Configuration et confiance TLS](/docs/domains/tls/configuration-and-trust/)
- [Référence API de TLS](/docs/reference/tls/)
