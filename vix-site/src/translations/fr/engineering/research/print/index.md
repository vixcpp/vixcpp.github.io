# Concevoir une interface de sortie prévisible pour C++

La sortie paraît simple jusqu’à ce qu’une interface doive préciser ce qu’elle affiche, quand elle signale un échec et si un appel réussi signifie que les octets ont été reçus. Vix Print traite le cas courant de l’écriture de valeurs sur la sortie standard en laissant ces questions explicites. Son unique opération publique est un modèle de fonction synchrone :

```cpp
// <vix/Print.hpp>
namespace vix
{
    template <typename... Values>
    bool print(const Values&... values) noexcept;
}
```

Un appel comme `vix::print("Position:", 42);` écrit `Position: 42`, suivi d’un saut de ligne. Le séparateur appartient à l’appel, pas à l’un des arguments. Un appel sans argument écrit uniquement le saut de ligne. Ce choix évite de demander aux appelants de préciser à chaque fois un séparateur et une fin de ligne, tout en laissant le formatage plus spécialisé à d’autres interfaces.

## Des valeurs, pas des chaînes de format

Le premier argument n’a aucune interprétation particulière. Une chaîne contenant `%` ou des accolades est affichée comme donnée ; elle ne commande pas la conversion des arguments suivants. L’implémentation choisit selon le type C++ : les booléens deviennent `true` ou `false`, les caractères et les chaînes sont copiés comme des octets, les entiers pris en charge utilisent `std::to_chars` et les nombres flottants utilisent `std::to_chars` au format général. La conversion numérique ne consulte donc pas la locale du processus. Les types non pris en charge provoquent un échec à la compilation.

```cpp
vix::print("count:", 3, "ready:", true);
// count: 3 ready: true
```

Les conteneurs standard finis pris en charge possèdent une représentation distincte. Leurs éléments apparaissent entre crochets, séparés par des virgules ; les chaînes imbriquées sont entourées de guillemets et leurs caractères spéciaux sont échappés. La profondeur de formatage des conteneurs est limitée à 16 niveaux. Il s’agit d’une politique de formatage, pas d’un format de sérialisation général : elle n’encode pas des objets arbitraires, ne conserve pas les informations de type et ne promet pas qu’on puisse reconstruire la valeur d’origine en analysant la sortie. La [référence Print](/docs/reference/standard/functions/print/) précise les types pris en charge.

## Un résultat concernant l’acceptation locale

Le type de retour est `bool`, pas un nombre d’octets ni un [Result](/docs/reference/standard/types/result/). `true` signifie que l’appel a remis ses octets au flux C `stdout` sans détecter d’erreur pendant l’appel. `false` signifie que la conversion ou l’écriture n’a pas pu s’achever comme demandé. La fonction n’appelle pas `fflush` après chaque ligne. Par conséquent, `true` n’établit pas qu’un périphérique du système, un lecteur de tube, un terminal ou un fichier durable a consommé les octets. Une vidange ultérieure du flux peut encore échouer. Sous POSIX, la disposition du processus pour `SIGPIPE` s’applique toujours à un tube rompu.

Un échec peut suivre une sortie partielle. Le formatage d’une grande valeur peut remplir et vider le tampon interne avant qu’une écriture ultérieure ou un contrôle de profondeur échoue. L’appelant ne peut pas interpréter `false` comme un retour arrière atomique. L’opération convient donc aux sorties ordinaires, sans constituer une transaction ni un transport fiable de messages.

Le tampon intermédiaire de 1 024 octets est local à chaque appel. Il regroupe le travail de formatage avant les écritures sur `stdout` et évite une allocation sur le tas pour ce tampon. Cela n’implique pas une seule écriture système par appel : le flux C peut mettre davantage de données en tampon, et une sortie plus grande est vidée par blocs. Cette conception évite de conserver un grand tampon local au thread entre les appels.

## La synchronisation a une frontière

Un mutex sérialise les appels complets à `vix::print` entre eux. Deux threads qui utilisent Print n’entrelacent pas leurs appels formatés à cette couche. Ce mutex ne peut pas coordonner un `printf`, un `std::cout` ou une écriture directe sur un descripteur. L’appel garde son verrou de sortie pendant le formatage ; un long parcours de conteneur occupe donc lui aussi ce verrou. Les applications qui mélangent plusieurs interfaces de sortie doivent les coordonner séparément si l’ordre compte.

Print appartient à [Standard](/docs/standard/) parce que son interface peut exprimer une sortie courante sans dépendre de Files ou Process. Cette frontière constitue aussi une limite : elle expose la sortie standard, pas une destination arbitraire, un système de style pour terminal ou une politique de journalisation. Les applications qui ont besoin de ces propriétés doivent choisir une interface dont la propriété et les garanties de livraison sont explicites.

L’implémentation et la déclaration publique figurent dans [Print.hpp public](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Print.hpp). L’en-tête rejette actuellement les constructions Android et WASI en attendant la qualification de stdout et de la synchronisation ; une interface générale de Standard ne doit pas être confondue avec une disponibilité universelle sur toutes les cibles.
