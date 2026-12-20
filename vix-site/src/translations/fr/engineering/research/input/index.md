# L’entrée est une suite de résultats, pas seulement du texte

Une ligne vide, la fin de l’entrée, un nombre mal formé, un dépassement de plage et un échec de lecture sont des événements différents. Une interface d’entrée textuelle qui les réduit à une chaîne vide ou à une valeur par défaut oblige l’appelant à deviner ce qui s’est produit. Vix Input utilise des valeurs [Result](/docs/reference/standard/types/result/) et des identités d’erreur distinctes pour que le programme puisse choisir sa réponse.

Les deux opérations principales ont des frontières différentes. `vix::input()` lit une ligne, retire sa fin de ligne et renvoie une chaîne propriétaire. `vix::input<T>()` ignore les espaces ASCII initiaux, lit une unité lexicale et la convertit entièrement vers un type pris en charge. L’appel explicite `input<std::string>()` lit une unité lexicale ; ce n’est pas une autre écriture de la lecture d’une ligne. Cette différence compte lorsque les lectures de lignes et d’unités lexicales sont combinées.

```cpp
// <vix/Input.hpp>
auto line = vix::input();          // complete line, including ordinary spaces
auto count = vix::input<int>();    // one whitespace-delimited token
```

Une ligne vide constitue une entrée réussie avec une chaîne vide. La fin de l’entrée avant tout octet de ligne produit `vix::input_error::end_of_input`. Si elle survient après quelques octets, la dernière ligne est retournée. La conversion typée rejette un préfixe numérique valide suivi d’autres caractères : `12x` n’est pas accepté silencieusement comme 12. Une syntaxe invalide et une valeur hors de la plage du type de destination sont signalées séparément. Ces distinctions permettent à l’appelant de demander d’autres données, de terminer l’entrée ou de signaler une erreur précise sans recourir à une valeur sentinelle.

## Le séparateur fait partie du modèle

Une lecture typée consomme son unité lexicale, mais laisse le premier séparateur qui la suit pour l’opération suivante. Si un nombre se termine au saut de ligne, la lecture de ligne suivante peut donc renvoyer une ligne vide. Supprimer automatiquement ce séparateur ferait perdre de l’information lors d’une utilisation mêlant unités lexicales et lignes. Ce comportement aide à analyser un flux structuré, mais les applications qui changent de mode d’analyse doivent en tenir compte explicitement. La [référence Input](/docs/reference/standard/functions/input/) définit les conversions prises en charge et les identités d’erreur exactes.

Le lecteur traite progressivement un flux d’entrée ouvert. Une ligne devient disponible lorsque son saut de ligne arrive ; il n’est pas nécessaire d’attendre que le producteur ferme le flux. Une lecture de bloc volumineux qui attendrait le remplissage de tout son tampon réduirait le nombre d’appels pour certaines charges de travail, mais pourrait retarder indéfiniment une ligne interactive. Ce compromis entre latence et progression a orienté l’implémentation fondée sur les caractères.

Une ligne ou une unité lexicale de type chaîne est limitée à 1 Mio. Une unité lexicale flottante est limitée à 256 octets. Lorsqu’une ligne dépasse sa limite, l’implémentation vide le reste de cette ligne avant de signaler `resource_limit`. La ligne suivante commence donc à une frontière définie si cette opération réussit. Un échec pendant cette vidange est un échec de lecture. Ce sont des limites par opération, pas des bornes sur l’ensemble des allocations du processus ou sur le temps passé à attendre un producteur.

## Invites et propriété

Une invite facultative est empruntée pendant la durée de l’appel. Elle est écrite littéralement sur stdout et vidée avant le début de la lecture. L’échec de l’invite possède sa propre identité d’erreur, car l’appelant peut avoir besoin de savoir si l’utilisateur a vu la question. Les appels Input sérialisent l’accès à leur propre voie stdin. La sortie de l’invite se coordonne avec `vix::print`, mais Input ne possède pas stdin et n’empêche pas d’autres bibliothèques de le mettre en tampon indépendamment. Mélanger `std::cin`, `scanf`, des lectures directes de descripteur et Vix Input sur le même flux exige une règle de propriété définie par l’application.

La chaîne retournée possède ses octets ; l’invite n’est pas conservée. La conversion des nombres flottants dépend de la disponibilité de la surcharge flottante de `std::from_chars` dans la bibliothèque C++ choisie. L’en-tête public rejette Android et WASI, et certaines configurations Apple libc++ testées ne fournissent pas cette surcharge. L’[implémentation publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Input.hpp) rend ces limites visibles à la compilation. Les autres échecs restent des résultats à l’exécution, pas des diagnostics du compilateur.
