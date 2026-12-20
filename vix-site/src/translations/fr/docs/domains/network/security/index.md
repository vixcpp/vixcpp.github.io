# Limites de sécurité

Une connexion TCP échange des octets en clair. Elle n’authentifie pas le pair et ne chiffre pas le trafic. Une connexion réussie prouve que le transport a été établi vers le point de terminaison sélectionné à ce moment-là, et non l’identité ou l’état de santé de l’application distante. La confidentialité et l’authentification cryptographiques nécessitent un transport sécurisé distinct et pris en charge, tel que le [domaine TLS](/docs/domains/tls/), avec son propre contrat de configuration et de validation. Network reste utilisable indépendamment de TLS.

Traitez les octets reçus comme non fiables. Validez la délimitation, les longueurs, l’encodage des caractères et la sémantique applicative avant de vous en servir pour allouer des ressources ou prendre des décisions. Bornez le nombre de connexions et l’état de l’analyse. Un socket d’écoute sur une adresse générique peut exposer un port sur davantage d’interfaces qu’un socket d’écoute en boucle locale ; choisissez délibérément l’adresse locale d’association. Les politiques de pare-feu et de permissions du système d’exploitation se situent en dehors de l’API Network.

La boucle locale limite la communication à l’hôte local, mais elle n’authentifie pas les autres processus locaux. Si une application exige l’identité du pair, choisissez un protocole authentifié adapté et vérifiez l’identité configurée. Si elle doit être isolée des autres utilisateurs ou processus locaux, établissez cette isolation au moyen du système d’exploitation et de l’environnement de déploiement.

Le domaine ne confine pas les pairs distants et ne fournit ni validation de certificat, ni identifiants, ni autorisation, ni limitation du débit, ni sûreté du protocole applicatif. Un point de terminaison est une adresse numérique et un port, pas une identité authentifiée. Une écriture locale acceptée par le socket ne prouve ni l’intégrité cryptographique ni le traitement distant.

## Code source

- [Déclarations publiques du fournisseur et des opérations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Provider.hpp): lancement, progression et exécution synchrone.
- [Déclarations des connexions TCP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/TcpConnection.hpp): transfert des flux et fermeture.
- [Implémentation de Network](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp): comportement des connexions, sockets d’écoute et opérations.
- [Implémentation du moteur](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp): disponibilité, échéances, continuations et arrêt.

## Documentation associée

- [Présentation de Network](/docs/domains/network/)
- [Référence API de Network](/docs/reference/network/)
- [Standard de Vix](/docs/standard/)
- [Domaine Concurrency](/docs/domains/concurrency/)
- [Plateformes prises en charge](/docs/domains/network/platform-support/)
- [Diagnostics](/docs/diagnostics/)
