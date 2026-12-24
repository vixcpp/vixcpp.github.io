## Fournisseur, SDK et plateformes prises en charge {#provider-and-platform}

Vix délègue à OpenSSL la cryptographie TLS, la vérification du chemin de certification et le traitement des enregistrements. La construction de Vix 3.0.2 exige OpenSSL **3.5.9 ou une version ultérieure de la série 3.5** pour ce composant. La commande `openssl` utilisée pour créer des certificats de développement peut avoir une autre version que les bibliothèques liées au programme. Maintenez le fournisseur déployé et son matériel de confiance comme une partie du déploiement.

Les cibles natives `vix.toml` sélectionnent `private = ["TLS"]` dans `[targets.sdk]`. Le SDK installé associe ce nom de composant natif public à son composant CMake conservé `TLSExperimental` et à sa cible exportée `vix::tls_experimental`. Le développement natif Vix ne requiert pas de fichier CMake de projet. Les consommateurs CMake externes existants doivent demander le composant `TLSExperimental` réel et satisfaire ses exigences de découverte d’OpenSSL. La bibliothèque TLS statique de Vix dépend publiquement de Network et de Standard ; OpenSSL SSL/Crypto sont des dépendances d’édition de liens. Une cible Network seule ne découvre ni ne lie OpenSSL du seul fait que TLS est installé. TLS ne requiert pas les domaines Concurrency ou HTTP.

| Plateforme | Composant TLS et limite d’exécution |
| --- | --- |
| Linux x86-64 GNU | La distribution hôte complète comprend TLS. L’exemple authentifié en boucle locale a été exécuté avec le CLI Vix 3.0.2. |
| Linux ARM64 GNU | La distribution hôte complète comprend TLS. Une qualification technique native antérieure couvre TLS/HTTP dans son périmètre déclaré ; aucune exécution ARM64 n’a été réalisée pendant cette phase documentaire. |
| macOS Intel et Apple Silicon | Les distributions hôtes complètes comprennent TLS. Une qualification technique native antérieure couvre les deux architectures dans son périmètre déclaré ; aucune exécution macOS n’a été réalisée pendant cette phase. |
| Windows x86-64 MSVC | La distribution hôte complète comprend TLS. Une qualification technique native antérieure couvre son périmètre déclaré ; aucune exécution Windows n’a été réalisée pendant cette phase. |
| SDK cibles Android ARM64 et x86-64 | Les archives hôtes Vix 3.0.2 contiennent des SDK cibles Android, mais la construction TLS exclut Android. Il ne s’agit pas d’une distribution hôte TLS Android. |
| SDK cible WASI Preview 2 | La construction TLS exclut WASI. Un SDK cible WASI inclus n’implique pas une capacité TLS native. |

Les emplacements de vérification par défaut d’OpenSSL et la découverte des bibliothèques à l’exécution dépendent de son empaquetage et de l’hôte. Un exécutable déplacé lié à des bibliothèques partagées doit pouvoir charger des bibliothèques OpenSSL compatibles. L’intégration native du CLI Vix sélectionne les bibliothèques de son SDK, mais la distribution du programme construit exige toujours une gestion des dépendances d’exécution. Les branches de plateforme du code source et un test en boucle locale sous Linux n’établissent pas des magasins de confiance, une entropie, des textes d’erreur ou un nettoyage équivalents ailleurs. Consultez la [qualification TLS et HTTP](/engineering/qualification/tls-http/) pour sa révision et son périmètre, et la [page de publication](/releases/v3.0.2/) pour les distributions publiées.

### Code source {#provider-and-platform--source-code}

- [CMakeLists.txt](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/CMakeLists.txt)

### Documentation associée {#provider-and-platform--related-documentation}

- [Guarantees and limitations](/docs/domains/tls/#guarantees-and-limitations)

### Spécifications et références externes {#provider-and-platform--specifications-and-external-references}

- [RFC 9325](https://www.rfc-editor.org/info/rfc9325/)
