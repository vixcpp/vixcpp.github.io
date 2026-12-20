# Séparer les frontières du transport, de la sécurité et du protocole

Un flux d’octets peut transporter des données applicatives sans en connaître le sens. TLS peut protéger les octets sans décider de la sémantique d’un message HTTP. HTTP peut définir la délimitation des requêtes et des réponses sans authentifier un pair. Vix confie respectivement ces responsabilités à [Network](/docs/domains/network/), [TLS](/docs/domains/tls/) et [HTTP](/docs/domains/http/). Cette séparation permet de raisonner sur chaque contrat avant de les composer.

```text
HTTP message semantics and framing
            ↓
TLS encryption and configured peer authentication (when selected)
            ↓
Network transport and byte transfer
```

La composition est conditionnelle. HTTP sur un transport Network non chiffré ne gagne pas de chiffrement. Une négociation TLS peut établir une communication chiffrée sans authentifier le point de terminaison attendu si la politique de confiance et d’identité de référence de l’appelant n’exige pas et n’achève pas cette vérification. Une connexion TCP réussie n’établit aucune de ces deux conditions.

## Contrôles de sécurité à la frontière TLS

Une voie cliente sécurisée exige une autorité de confiance, une identité attendue du pair, une négociation achevée et un résultat de vérification avant de traiter les données applicatives comme authentifiées. L’adresse réseau, le nom de serveur TLS et l’identité attendue du certificat sont des valeurs liées, mais distinctes. Une chaîne de certificats peut être valide sous une ancre de confiance tout en désignant un autre service. Le [modèle de sécurité TLS](/docs/domains/tls/) définit la configuration publique et le comportement en cas d’échec.

La fermeture traverse aussi les couches. La fin du flux TCP signifie qu’un transport a cessé de fournir des octets. Ce n’est pas un `close_notify` TLS et cela n’établit pas un arrêt authentifié du protocole. L’implémentation TLS et l’appelant doivent distinguer ces résultats lorsque l’API publique les rend observables. De même, une écriture locale achevée ne prouve pas que l’application du pair a traité les données.

## Contrôles de délimitation à la frontière HTTP

HTTP/1.1 lit un flux d’octets dans lequel une lecture du transport peut contenir une partie d’un message ou plusieurs messages. Les règles de délimitation, notamment la longueur du corps et, le cas échéant, la fermeture de la connexion, déterminent où se termine un message. Un analyseur qui accepte des données progressivement peut néanmoins conserver un corps entier en mémoire avant de le fournir à l’application ; l’analyse incrémentale ne signifie pas automatiquement traitement en flux du corps. Les limites imposées aux en-têtes et aux corps empêchent un message de consommer une quantité illimitée de mémoire de l’analyseur, mais ne bornent pas le nombre total de sessions simultanées d’un serveur.

L’utilisation de HTTP sans TLS a été conçue comme une voie de dépendances distincte de HTTP sur TLS. Cela compte pour les programmes qui n’ont pas besoin d’un fournisseur cryptographique. L’[analyseur HTTP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp) et la [configuration TLS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/TlsConfig.cpp) montrent où ces responsabilités entrent dans l’implémentation.

La qualification fonctionnelle a exercé des échecs d’authentification, des échanges ordinaires, des entrées de transport partielles, des interruptions et certaines constructions sur différentes plateformes. Ces éléments étayent le sous-ensemble documenté, pas un audit de sécurité indépendant, toutes les fonctions de la spécification HTTP ou un comportement universel sur toutes les plateformes. Les exigences de sécurité doivent être vérifiées par rapport aux contrats [TLS](/docs/domains/tls/) et [HTTP](/docs/domains/http/) actuels pour la configuration réellement utilisée.
