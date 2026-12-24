## Chemins {#paths}

`vix::files::Path` représente un chemin du système de fichiers. Il possède sa représentation et peut être copié, déplacé et affecté indépendamment de tout fichier ou répertoire ouvert. Incluez `<vix/files/Path.hpp>` si seules les opérations sur les chemins sont nécessaires, ou `<vix/files/Files.hpp>` si le programme effectue aussi des E/S sur le système de fichiers.

La manipulation des chemins est lexicale. Construire un chemin, joindre deux chemins ou extraire un nom de fichier n’ouvre aucun fichier, ne résout aucun lien symbolique et ne vérifie aucune permission. L’objet désigné par un chemin est déterminé lorsqu’une opération sur le système de fichiers utilise ce chemin.

### Construire un chemin {#paths--constructing-a-path}

Utilisez `Path::from_utf8()` pour construire un chemin à partir du texte de l’application. `Path` n’a pas de constructeur par défaut.

```cpp
static vix::Result<Path> from_utf8(std::string_view value);
```

L’entrée doit être un texte UTF-8 valide et ne doit pas contenir d’octet NUL intégré. Un UTF-8 invalide produit `errors::path_not_utf8` ; un NUL intégré produit `errors::invalid_path`. Sous Windows, le texte doit aussi pouvoir être converti en représentation native des chemins à caractères larges. L’échec de cette conversion native produit `errors::invalid_path`.

La fonction copie le texte fourni dans le `Path` renvoyé. La chaîne d’origine n’a pas besoin de rester vivante. Une conversion réussie ne signifie pas que le système de fichiers accepte le nom. Les restrictions sur la longueur des composants, les noms réservés et les autres règles de nommage propres à la plateforme peuvent n’apparaître qu’à l’utilisation du chemin.

Une chaîne vide est acceptée. `empty()` renvoie `true` pour le chemin obtenu, qui est considéré comme relatif. Un chemin vide est distinct de `.` ; utilisez explicitement `.` pour désigner le répertoire courant.

### Chemins relatifs et absolus {#paths--relative-and-absolute-paths}

`is_absolute()` classe le chemin stocké selon les règles du fournisseur. `is_relative()` est son inverse logique. Aucune de ces fonctions n’accède au système de fichiers ni ne transforme un chemin relatif en chemin absolu.

Sous POSIX, un chemin absolu commence par `/`, tandis que les barres obliques inverses sont des caractères ordinaires du nom de fichier. Le fournisseur Windows reconnaît les chemins commençant par l’un ou l’autre séparateur, ainsi que les lettres de lecteur suivies de deux-points et d’un séparateur.

| Écriture du chemin | POSIX | Windows |
| --- | --- | --- |
| `data/report.txt` | Relatif | Relatif |
| `/data/report.txt` | Absolu | Absolu |
| `C:/data/report.txt` | Relatif | Absolu |
| `C:report.txt` | Relatif | Relatif |
| `folder\report.txt` | Relatif | Relatif |

Sous Windows, la classification de `is_absolute()` n’équivaut pas à exiger un chemin entièrement qualifié. Un chemin tel que `\data\report.txt` commence à la racine du lecteur courant, tandis que `C:report.txt` est relatif au répertoire courant du lecteur C. Cette classification seule ne garantit pas l’indépendance vis-à-vis de l’environnement du processus.

Les chemins relatifs sont résolus lorsqu’une opération comme `open()` ou `info()` accède au système de fichiers. `Path::from_utf8()` ne capture pas le répertoire de travail. Si ce répertoire change, une opération ultérieure utilisant le même chemin relatif peut désigner un autre objet. Les bibliothèques intégrées dans une application plus vaste doivent tenir compte du répertoire de travail commun au processus lorsqu’elles acceptent des chemins relatifs.

### Joindre et examiner des chemins {#paths--joining-and-inspecting-paths}

`joined()` associe un chemin à un chemin relatif et renvoie un nouveau `Path`. Son argument doit satisfaire `is_relative()` ; passer un chemin absolu viole le contrat et termine le processus. L’opération ne crée aucun répertoire et ne vérifie pas l’existence du résultat.

Le programme suivant construit un chemin vers un rapport et en extrait les composants. Il n’accède pas au système de fichiers et peut s’exécuter dans un répertoire vide.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Path.hpp>

int main()
{
    using vix::files::Path;

    auto base = Path::from_utf8("reports");
    auto name = Path::from_utf8("annual.tar.gz");

    if (!base || !name)
    {
        return 1;
    }

    const auto path = base.value().joined(name.value());
    if (!vix::print("Path:", path.display()))
    {
        return 1;
    }

    if (auto parent = path.parent())
    {
        if (!vix::print("Parent:", parent->display()))
        {
            return 1;
        }
    }

    if (auto filename = path.filename())
    {
        if (!vix::print("Filename:", filename->display()))
        {
            return 1;
        }
    }

    if (auto extension = path.extension())
    {
        if (!vix::print("Extension:", extension->display()))
        {
            return 1;
        }
    }

    return 0;
}
```

```console
$ vix main.cpp
Path: reports/annual.tar.gz
Parent: reports
Filename: annual.tar.gz
Extension: .gz
```

`parent()`, `filename()` et `extension()` renvoient un `std::optional<Path>`, pas des chaînes. Une valeur facultative vide signifie que le composant demandé n’est pas disponible ; elle ne représente pas une erreur d’E/S. L’extension inclut son point initial et provient du dernier composant du nom de fichier, pas du contenu du fichier.

Les fournisseurs actuels diffèrent dans certains cas limites. Par exemple, l’implémentation POSIX ignore les caractères `/` finaux lors de l’extraction du nom de fichier : `folder/` a donc pour nom `folder`. Windows délègue l’extraction des composants à `std::filesystem::path`, où un séparateur final peut au contraire donner un nom de fichier vide. Sous POSIX, `extension()` renvoie actuellement `.` pour `..` ; l’implémentation Windows considère que `..` n’a pas d’extension. N’utilisez pas ces cas limites comme méthode portable de classification des chemins.

Windows délègue aussi la jonction à `std::filesystem::path`. Un opérande relatif à un lecteur peut modifier la racine du résultat au lieu de se comporter comme un simple composant enfant. La précondition `is_relative()` ne promet pas que le résultat reste sous le chemin de base. Les chemins dérivés sous Windows utilisent l’écriture générique des séparateurs `/` ; la construction à partir du texte de l’application conserve l’écriture fournie.

### Normalisation lexicale et égalité {#paths--lexical-normalization-and-equality}

`lexically_normal()` renvoie un nouveau chemin dont les séparateurs redondants et les composants `.` ou `..` sont simplifiés selon les règles lexicales du fournisseur. Le chemin d’origine reste inchangé.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Path.hpp>

int main()
{
    using vix::files::Path;

    auto original = Path::from_utf8("data/./cache/../config.json");
    auto expected = Path::from_utf8("data/config.json");
    if (!original || !expected)
    {
        return 1;
    }

    const auto normalized = original.value().lexically_normal();

    if (!vix::print(original.value().display()))
    {
        return 1;
    }
    if (!vix::print(normalized.display()))
    {
        return 1;
    }
    if (!vix::print(original.value() == expected.value()))
    {
        return 1;
    }
    return vix::print(normalized == expected.value()) ? 0 : 1;
}
```

```console
$ vix main.cpp
data/./cache/../config.json
data/config.json
false
true
```

L’égalité compare les représentations stockées. Elle ne tient compte ni des règles de casse du système de fichiers, ni des autres écritures possibles, ni des liens matériels ou symboliques. La normalisation peut rendre certaines écritures égales, mais elle ne teste pas l’identité des objets du système de fichiers.

La normalisation ne préserve pas nécessairement la sémantique d’un accès au système de fichiers. Le système peut résoudre un lien symbolique intermédiaire avant d’interpréter `..`, tandis que la normalisation lexicale ignore les liens. Elle peut aussi supprimer des composants dont le système de fichiers aurait autrement vérifié l’existence.

Dans l’implémentation POSIX actuelle, normaliser un chemin vide produit `.`. Windows utilise `std::filesystem::path::lexically_normal()`, qui laisse un chemin vide inchangé. Si cette distinction importe à l’application, vérifiez l’entrée vide avant la normalisation. Les séparateurs finaux et l’écriture des racines peuvent aussi différer entre fournisseurs.

### UTF-8 et sortie de diagnostic {#paths--utf-8-and-diagnostic-output}

`to_utf8()` renvoie un `Result<std::string>` contenant le chemin stocké sous forme UTF-8 lorsqu’une conversion sans perte est possible. `display()` renvoie une chaîne de diagnostic qui échappe les octets hors de l’ASCII imprimable sous la forme `\xHH`, avec des chiffres hexadécimaux majuscules. Même un nom UTF-8 valide contenant des caractères non ASCII est échappé octet par octet. Les barres obliques inverses imprimables ne sont pas échappées : cette représentation n’est donc pas réversible et ne doit pas servir à reconstruire un chemin.

Par exemple, un chemin construit à partir de l’écriture UTF-8 de `café.txt` a pour représentation d’affichage `caf\xC3\xA9.txt`. `to_utf8()` renvoie à la place le texte UTF-8 lui-même.

Sous POSIX, l’énumération d’un répertoire peut renvoyer des noms natifs qui ne sont pas valides en UTF-8. Un tel `Path` reste utilisable par les opérations Files, sous réserve des règles normales du système de fichiers. Son `to_utf8()` échoue avec `errors::path_not_utf8`, tandis que `display()` produit malgré tout un texte de diagnostic imprimable. Sous Windows, l’itérateur de répertoire actuel signale `errors::path_not_utf8` si une entrée native ne peut pas être convertie en UTF-8 ; il ne renvoie pas un chemin contenant ce nom impossible à convertir.

Le programme suivant affiche les chemins du répertoire `entries`, avec une sortie de diagnostic lorsqu’un nom natif ne peut pas être converti en UTF-8. Conserver le `Path` d’origine évite de perdre l’accès à ce nom.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

int main()
{
    using namespace vix::files;

    auto root = Path::from_utf8("entries");
    if (!root)
    {
        return 1;
    }

    auto opened = iterate(root.value());
    if (!opened)
    {
        return 1;
    }

    auto iterator = opened.take();
    while (true)
    {
        auto next = iterator.next();
        if (!next)
        {
            return 1;
        }

        auto entry = next.take();
        if (!entry)
        {
            break;
        }

        const Path &path = entry->path();
        auto text = path.to_utf8();
        if (text)
        {
            if (!vix::print(text.value()))
            {
                return 1;
            }
        }
        else
        {
            if (!vix::print(path.display(), "(not UTF-8)"))
            {
                return 1;
            }
        }
    }

    auto closed = iterator.close();
    if (!closed)
    {
        return 1;
    }
    return 0;
}
```

```console
$ mkdir entries
$ printf sample > entries/name.txt
$ vix main.cpp
entries/name.txt
```

Utilisez systématiquement `display()` si la sortie est destinée à un journal de diagnostic où des octets de contrôle littéraux ou un affichage Unicode ambigu ne sont pas souhaitables. L’ordre des entrées du répertoire n’est pas spécifié. Voir [Répertoires](/docs/domains/files/#directories) pour le cycle de vie de l’itérateur et le comportement en cas d’échec.

### Chemins et accès au système de fichiers {#paths--paths-and-filesystem-access}

Un `Path` n’est ni un jeton d’autorisation ni une ressource ouverte. Ni la normalisation ni la jonction ne prouvent qu’une opération sur le système de fichiers reste confinée dans un répertoire donné. Les applications qui acceptent des chemins franchissant leur frontière de confiance ont besoin d’une politique d’accès indépendante et d’une isolation adaptée du système de fichiers. L’interface Files actuelle ne fournit ni capacité relative à un répertoire ni bac à sable.

Les erreurs de conversion d’un chemin décrivent la représentation d’un nom. Les erreurs des opérations ultérieures décrivent ce qui s’est produit lorsque le système a tenté d’utiliser ce nom. Ces vérifications sont indépendantes : un chemin valide peut être absent, inaccessible ou désigner un autre objet ultérieurement. Voir [Ouverture des fichiers](/docs/domains/files/#opening-files) pour le passage d’un chemin à un `File` propriétaire, et [Considérations de sécurité](/docs/domains/files/#security) pour les limites des vérifications fondées sur les chemins.

Exécutez les exemples complets de cette page avec `vix main.cpp`, comme indiqué dans [Premiers pas](/docs/domains/files/#getting-started). Les différences Windows reposent sur l’examen du code du fournisseur et n’ont pas été vérifiées par une exécution native sous Windows.

### Code source {#paths--source-code}

- [Path.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Path.hpp) déclare la valeur de chemin propriétaire et les opérations lexicales.
- [FilesPosix.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp) et [FilesWindows.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp) implémentent le comportement des chemins propre à chaque fournisseur.

### Documentation associée {#paths--related-documentation}

- [Référence de Path](/docs/reference/files/types/path/) définit chaque opération.
- [Considérations de sécurité](/docs/domains/files/#security) explique pourquoi les chemins lexicaux ne garantissent pas le confinement.
