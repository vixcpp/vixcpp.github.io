# Vix 3.0.2 améliore l’accès au Registry

Vix 3.0.2 a été publié le 18 décembre 2026. Cette version de maintenance de la CLI permet d’utiliser le Vix Registry officiel depuis une nouvelle installation sur les hôtes Linux qualifiés, sans définir manuellement un chemin d’autorités de certification ni créer un fichier de confiance du registre.

La CLI Linux recherche désormais un ensemble d’autorités de certification système utilisable lorsqu’aucun chemin de certificat n’est configuré. Elle inclut aussi l’ancre de confiance publique de récupération du Registry officiel, qui authentifie le manifeste de confiance et les clés de signature qu’il autorise. La vérification de la chaîne de certificats, du nom d’hôte et des signatures des paquets reste obligatoire. Les paramètres de certificat personnalisés et la configuration des registres privés restent disponibles.

Vix 3.0.2 conserve le modèle de programmation de Vix 3.0. Consultez les [détails de la version](/releases/v3.0.2/) pour connaître les conditions et la qualification, choisissez une archive dans les [téléchargements](/downloads/) ou suivez le [guide d’installation](/docs/installation/). Le [Registry officiel](https://registry.vixcpp.com/) répertorie les paquets publiés.
