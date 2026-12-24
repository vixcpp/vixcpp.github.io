## Mémoire et performances {#memory-and-performance}

Les besoins en mémoire de Files dépendent de l’opération. Une lecture intégrale conserve le contenu dans un conteneur, tandis que `File::read_some()` transfère les octets dans une mémoire fournie par l’appelant. Le parcours d’un répertoire renvoie une entrée à la fois. Ces différences importent lorsque la taille de l’entrée n’est pas connue à l’avance ou que plusieurs opérations s’exécutent dans le même processus.

Files effectue des E/S synchrones. Le temps passé dans une opération dépend du système d’exploitation, du système de fichiers, du périphérique de stockage et de l’activité concurrente. Un petit tampon limite l’espace nécessaire à ce tampon ; il ne borne pas le temps requis pour le remplir.

### Lectures intégrales {#memory-and-performance--whole-file-reads}

`read_all()` renvoie un `std::vector<std::byte>` contenant le fichier. L’implémentation actuelle alloue un tampon temporaire de 64 Kio et ajoute les données au vecteur au fil de la lecture. Le vecteur peut allouer une capacité supplémentaire en grandissant. Sa capacité, le tampon temporaire et les allocations liées à la construction du résultat contribuent tous au coût mémoire de l’opération.

`ReadLimit` borne la quantité de contenu acceptée par l’appelant. Il ne borne ni la capacité du vecteur, ni le nombre total d’octets demandés au système d’exploitation, ni la mémoire consommée par le processus. L’implémentation vérifie la limite après chaque lecture réussie, avant d’ajouter les octets reçus. Même une lecture avec une limite de zéro alloue le tampon temporaire après l’ouverture du fichier.

Ne choisissez pas une limite de lecture uniquement d’après la mémoire physique disponible sur la machine. Tenez compte des autres allocations, des lectures concurrentes et de la croissance des conteneurs. `ReadLimit::maximum()` supprime en pratique le plafond de contenu sans changer la stratégie d’allocation.

#### Lecture de texte {#memory-and-performance--reading-text}

`read_utf8()` obtient d’abord les octets avec `read_all()`, puis construit une `std::string` et valide l’encodage. Le vecteur et la chaîne coexistent pendant la construction et la validation. Pour un grand fichier texte, la mémoire occupée par les deux représentations peut approcher ou dépasser le double de la taille du contenu, en tenant compte de la capacité des conteneurs et des autres allocations.

La validation UTF-8 exige elle aussi d’examiner l’entrée. Une séquence invalide proche de la fin d’un grand fichier peut n’être détectée qu’après l’essentiel du travail de validation. La limite de lecture est vérifiée avant la validation du texte ; son dépassement renvoie une erreur de taille sans produire de chaîne.

Pour de petits fichiers de configuration, lire et valider tout le fichier est souvent pratique. Pour traiter progressivement de grands fichiers texte, utilisez un décodeur en flux qui conserve son état entre les blocs. Une séquence UTF-8 peut traverser une frontière de tampon. Files n’expose actuellement aucun décodeur UTF-8 incrémental.

Voir [Lecture des fichiers](/docs/domains/files/#reading-files) pour les contrats de lecture et le comportement des erreurs.

### Utiliser des tampons réutilisables {#memory-and-performance--working-with-reusable-buffers}

Un `File` ouvert accepte un `std::span<std::byte>` pour la lecture et un `std::span<const std::byte>` pour l’écriture. Un `span` décrit une mémoire existante ; sa construction n’alloue pas d’espace pour ses éléments. Lorsque le transfert réussit, les fournisseurs natifs actuels passent la mémoire fournie à l’opération sous-jacente de lecture ou d’écriture sans allouer de second tampon de transfert dans Files.

Le tampon peut être un tableau, un vecteur alloué une fois ou une mémoire issue d’un pool géré par l’application. Un grand tableau automatique consomme de la pile, ce qui peut compter sur des threads ayant une petite pile. Un tampon alloué sur le tas présente d’autres coûts d’allocation et de durée de vie. Aucune de ces approches ne supprime toutes les allocations du reste de l’opération : ouvrir un fichier, construire un chemin et signaler un échec peuvent allouer de la mémoire.

Le nombre d’octets renvoyé par `read_some()` ou `write_some()` peut être inférieur à la taille du `span`. Réutilisez le tampon et avancez parmi les octets reçus ou restants au lieu de supposer qu’un appel unique termine le transfert. Voir [E/S en flux](/docs/domains/files/#streaming-io) pour des boucles complètes.

Un tampon plus grand peut réduire le nombre d’appels au système d’exploitation lors d’E/S séquentielles. Un tampon plus petit réduit la mémoire conservée par opération et peut être préférable si beaucoup de fichiers sont traités simultanément. Il n’existe pas de taille optimale universelle. Le schéma d’accès, les limites natives de transfert, le cache du système de fichiers et le traitement des données influencent tous le résultat.

Le fournisseur Windows limite chaque demande de transfert CRT à la plage d’un `unsigned int` ; les restrictions natives peuvent imposer des limites plus basses. Le fournisseur POSIX passe la taille du `span` à `read()` ou `write()`. Ne supposez pas que des demandes individuelles très grandes se comportent de façon identique entre plateformes. Utilisez des blocs raisonnables et tenez compte des transferts partiels avec les deux fournisseurs.

### Comparer les stratégies de lecture {#memory-and-performance--comparing-read-strategies}

| Opération | Stockage conservé par l’appel | Travail supplémentaire |
| --- | --- | --- |
| `read_all()` | Un vecteur contenant les octets acceptés, plus le tampon temporaire et l’excédent de capacité | Lit jusqu’à la fin et vérifie `ReadLimit`. |
| `read_utf8()` | Le vecteur binaire et une chaîne distincte peuvent coexister | Valide chaque octet accepté comme UTF-8. |
| Appels répétés à `read_some()` | Le tampon réutilisable de l’appelant | L’appelant traite les lectures partielles, la fin du fichier, les limites et les données. |

Cette comparaison décrit les allocations, pas une vitesse mesurée. Aucun chiffre de benchmark ne constitue une garantie de performance de Files. Pour mesurer une charge, exécutez chaque approche dans un processus distinct avec une entrée représentative, le système de fichiers voulu et des conditions définies de compilateur et de cache. Incluez la validation UTF-8 lorsque vous comparez les lectures de texte aux lectures d’octets.

### Écriture et copie {#memory-and-performance--writing-and-copying}

`write_all()` écrit depuis le `span` de l’appelant et avance jusqu’à ce que tous les octets soient transférés ou qu’une erreur survienne. Il ne crée pas un second conteneur de toute la taille de l’entrée. L’appelant doit néanmoins tenir compte de la mémoire occupée par l’entrée elle-même. `write_utf8()` valide son entrée avant d’appeler l’écriture binaire ; il ne convertit pas le contenu vers un autre encodage.

Les deux implémentations natives de `copy_file()` allouent un tampon de transfert de 64 Kio et ouvrent simultanément la source et un fichier intermédiaire. L’implémentation actuelle transfère les octets par ce tampon, sans demander de clonage natif du système de fichiers ni préserver les régions creuses. La copie d’un fichier creux peut donc occuper beaucoup plus de stockage que sa source.

Le tampon de transfert borné ne borne pas la consommation totale de mémoire ou de stockage du processus. Le fichier intermédiaire demande de l’espace supplémentaire jusqu’à la publication de la copie. Voir [Copie et renommage](/docs/domains/files/#copying-and-renaming) pour les échecs et la préservation de la destination.

Les opérations d’écriture et de copie de niveau supérieur ne demandent pas explicitement la synchronisation du contenu vers le stockage persistant. Mesurer la durée d’un `write_all()` ou `copy_file()` réussi n’équivaut pas à mesurer une écriture suivie de la synchronisation native du stockage. Les applications doivent mesurer la séquence de mise à jour complète exigée par leur politique de persistance. Voir [Écriture des fichiers](/docs/domains/files/#writing-files).

### Parcours de répertoire et ressources natives {#memory-and-performance--directory-traversal-and-native-resources}

`DirectoryIterator` renvoie les entrées une par une au lieu de construire une collection complète. L’itérateur possède l’état natif du parcours et stocke un chemin de base. Chaque entrée renvoyée contient sa propre représentation du chemin. Le coût de cette construction dépend de la longueur du chemin de base et du nom de l’entrée.

Sous POSIX, le parcours utilise `readdir()` et l’indication de type native de l’entrée. Sous Windows, le fournisseur utilise `std::filesystem::directory_iterator` et examine l’état de l’entrée. La mise en tampon native, les consultations de métadonnées et la conversion des chemins peuvent engendrer des coûts différents selon le fournisseur. Aucun nombre commun d’allocations ni débit de parcours n’est garanti.

Conserver les entrées dans un conteneur, trier tous les noms ou consulter les métadonnées de chaque entrée ajoute de la mémoire et du travail au-delà de l’itérateur lui-même. Pour les grands répertoires, traitez et libérez chaque entrée à son arrivée si l’application n’a pas besoin d’une liste complète.

Les fichiers et itérateurs ouverts consomment aussi d’autres ressources que la mémoire. Sous POSIX, un processus peut épuiser ses descripteurs disponibles alors qu’il lui reste beaucoup de mémoire sur le tas. Limitez le nombre de ressources ouvertes simultanément selon l’environnement de déploiement et libérez-les lorsque le travail est terminé.

La suppression récursive possède un autre modèle de ressources que le parcours non récursif. L’implémentation POSIX descend récursivement en conservant les ressources des répertoires sur son chemin actif. Elle impose une limite interne de profondeur de 256, mais n’expose ni nombre maximal d’entrées configurable ni budget de descripteurs. Les hiérarchies profondes peuvent épuiser les ressources natives ou la pile d’appels avant cette limite. Voir [Suppression des fichiers et des répertoires](/docs/domains/files/#removing).

### Échecs d’allocation {#memory-and-performance--allocation-failures}

La politique d’allocation de Standard distingue l’épuisement du tas du processus des erreurs opérationnelles récupérables. Une allocation qui échoue avec `std::bad_alloc` dans `detail::allocation_or_terminate()` termine le processus au lieu de renvoyer une erreur Files. Elle s’applique notamment aux tampons et à la croissance du contenu lors des lectures intégrales, à la construction de la chaîne UTF-8 et à l’allocation du tampon de copie.

Toutes les allocations natives ou de bibliothèque ne sont pas nécessairement couvertes par le même mécanisme. Files ne promet pas que tout échec de ressources arbitraire sera converti en `Result` et ne fournit aucun moyen général de récupérer après un épuisement de la mémoire. Une limite de contenu aide à éviter une accumulation indésirable, mais ne réserve pas de mémoire et ne garantit pas la réussite des allocations en dessous de la limite.

`errors::resource_exhausted` décrit les échecs opérationnels associés à cette identité, comme l’épuisement des descripteurs sous POSIX. Ne l’interprétez pas comme une notification récupérable d’épuisement du tas. Voir [Gestion des erreurs](/docs/domains/files/#error-handling).

### Modèle de coût {#memory-and-performance--cost-model}

Le tableau suivant décrit le traitement réussi d’un fichier ordinaire fini et inchangé de N octets, avec un tampon de B octets fourni par l’appelant et un répertoire de E entrées. Il décrit la quantité de données traitées et conservées, pas une limite supérieure de la latence des E/S natives. Le stockage des chemins, les ressources natives et les surcoûts du runtime s’y ajoutent.

| Opération | Travail proportionnel à | Stockage du contenu |
| --- | --- | --- |
| `read_all()` | N, y compris la croissance amortie du vecteur | O(N), plus un tampon temporaire de 64 Kio |
| `read_utf8()` | N, y compris la copie et la validation UTF-8 | O(N), avec coexistence temporaire du vecteur et de la chaîne |
| Lecture ou écriture incrémentale | N sur toute la boucle de transfert | O(B), si l’application ne conserve pas les blocs |
| `write_all()` | N | Contenu existant fourni par l’appelant ; aucune copie interne de taille complète |
| `write_utf8()` | N, y compris la validation | Texte existant fourni par l’appelant ; aucune copie interne de taille complète |
| `copy_file()` | N | Tampon de transfert de 64 Kio chez les fournisseurs actuels |
| Parcours par `DirectoryIterator` | E entrées, y compris la construction des chemins et l’énumération native | Une entrée renvoyée à la fois, si l’appelant écarte les précédentes |

Ces coûts ne sont pas des budgets stricts. Par exemple, la lecture d’un fichier qui change n’observe pas nécessairement un N fixe, et un répertoire modifié simultanément ne produit pas nécessairement un E fixe. Les appels natifs peuvent bloquer ; Files ne fournit ni annulation ni échéance.

Pour un déploiement limité en mémoire, choisissez l’opération selon les données qui doivent rester disponibles après chaque appel. Si l’entrée peut être traitée progressivement, gardez un tampon réutilisable et imposez séparément une limite au travail total. Bornez le nombre d’opérations simultanées et de ressources ouvertes autant que la taille de chaque tampon. Une lecture intégrale peut rester le choix le plus simple si la taille maximale de l’entrée et le coût de ses allocations sont acceptables.

Voir [Plateformes prises en charge](/docs/domains/files/#platform-support) pour les restrictions propres aux cibles et [Garanties et limites](/docs/domains/files/#guarantees-and-limitations) pour la distinction entre comportement pris en charge et garanties de ressources.

### Code source {#memory-and-performance--source-code}

- [FilesCommon.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesCommon.cpp) implémente les lectures intégrales, les écritures et la validation du texte.
- [FilesPosix.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp) et [FilesWindows.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp) implémentent les transferts et copies natifs.

### Documentation associée {#memory-and-performance--related-documentation}

- [Lecture des fichiers](/docs/domains/files/#reading-files) définit les limites de lecture intégrale.
- [E/S en flux](/docs/domains/files/#streaming-io) montre l’utilisation de tampons réutilisables.
