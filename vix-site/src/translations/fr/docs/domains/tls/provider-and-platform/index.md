# Fournisseur, SDK et plateformes prises en charge

Vix délègue à OpenSSL la cryptographie TLS, la vérification du chemin de certification et le traitement des enregistrements. Le code source examiné requiert OpenSSL **3.5.9 et une version inférieure à 3.6** pour compiler le composant. Le SDK Linux installé pour ces exemples contient OpenSSL **3.5.9**. La commande système `openssl` utilisée pour créer des certificats jetables peut avoir une autre version ; elle ne prouve pas celle du fournisseur lié au programme. Mettez à jour les bibliothèques cryptographiques déployées selon la plage prise en charge par le SDK et sa politique de maintenance de sécurité.

Les cibles natives `vix.toml` sélectionnent `private = ["TLS"]` dans `[targets.sdk]`. Le SDK installé associe ce nom de composant natif public à son composant CMake conservé `TLSExperimental` et à sa cible exportée `vix::tls_experimental`. Le développement natif Vix ne requiert pas de fichier CMake de projet. Les consommateurs CMake externes existants doivent demander le composant `TLSExperimental` réel et satisfaire ses exigences de découverte d’OpenSSL. La bibliothèque TLS statique de Vix dépend publiquement de Network et de Standard ; OpenSSL SSL/Crypto sont des dépendances d’édition de liens. Une cible Network seule ne découvre ni ne lie OpenSSL du seul fait que TLS est installé. TLS ne requiert pas les domaines Concurrency ou HTTP.

| Plateforme | Limite du code source et de la compilation | Éléments vérifiés ici |
| --- | --- | --- |
| Linux x86-64 | Composant TLS et OpenSSL 3.5.9 installés dans le SDK choisi. | Échange natif en boucle locale entre deux processus et tests ciblés du code source exécutés. |
| macOS et Windows | La configuration de compilation admet ces fournisseurs Network si une version compatible d’OpenSSL est disponible. | Chemins de code examinés ; aucune qualification de sécurité à l’exécution n’a été effectuée ici. |
| Android, WASI, WebAssembly dans le navigateur | La condition CMake de TLS refuse ces cibles dans le code source examiné. | Non pris en charge par ce composant. |

Les emplacements de vérification par défaut d’OpenSSL et la découverte de ses bibliothèques à l’exécution dépendent de son empaquetage et de l’hôte. Un exécutable déplacé lié à des bibliothèques partagées doit pouvoir trouver ses bibliothèques OpenSSL au chargement. L’intégration native du CLI Vix sélectionne les bibliothèques de son SDK, mais la distribution du programme compilé doit inclure des bibliothèques d’exécution compatibles ou en dépendre selon la plateforme cible. Les branches de plateforme du code source et un test réussi sous Linux n’établissent pas des magasins de confiance, une entropie, des textes d’erreur ou un comportement de nettoyage équivalents ailleurs.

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
