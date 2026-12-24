## Premiers pas {#getting-started}

Créez un répertoire de travail neuf pour cet exemple. Le programme écrit un fichier, le relit et affiche son contenu. Il utilise la création exclusive : un fichier existant n’est jamais remplacé.

<a id="getting-started--first-program"></a><a id="getting-started--run-with-the-native-toolchain"></a>
### Écrire et lire un fichier {#getting-started--write-and-read-a-file}

Enregistrez ce programme complet sous le nom **main.cpp**. Exécutez-le par [exécution directe du fichier source](/docs/toolchain/commands/run/) :

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

int main()
{
    using namespace vix::files;

    auto path = Path::from_utf8("hello.txt");
    if (!path)
    {
        return 1;
    }

    auto written = write_utf8(path.value(), "Hello from Vix!", WriteOptions::create_new());
    if (!written)
    {
        return 2;
    }

    auto content = read_utf8(path.value(), ReadLimit{1024});
    if (!content)
    {
        return 3;
    }

    return vix::print(content.value()) ? 0 : 4;
}
```

```console
$ vix main.cpp
Hello from Vix!
```

L’exécution réussie crée **hello.txt** avec exactement ce contenu (15 octets UTF-8, sans saut de ligne final) :

```text
Hello from Vix!
```

[Path::from_utf8()](/docs/reference/files/types/path/from_utf8/) valide l’écriture du chemin. [WriteOptions::create_new()](/docs/reference/files/types/writeoptions/create_new/) choisit la création exclusive ; [write_utf8()](/docs/reference/files/functions/write_utf8/) l’applique. [read_utf8()](/docs/reference/files/functions/read_utf8/) accepte au plus 1 024 octets de contenu et valide UTF-8. [vix::print()](/docs/reference/standard/functions/print/) écrit le texte renvoyé sur la sortie standard.

### Réexécuter le programme {#getting-started--run-it-again}

Le fichier existe maintenant. Une seconde exécution emprunte la branche d’échec et laisse son contenu inchangé :

```console
$ vix main.cpp
program exited with status 2
```

Le diagnostic provient de la CLI Vix après le retour du code 2 par le programme. Celui-ci n’affiche pas lui-même de message d’erreur. Pour répéter la réussite, utilisez un nouveau répertoire d’exemple ou supprimez uniquement son fichier **hello.txt** après en avoir vérifié le contenu. Sous Linux et macOS, inspectez-le avec `cat hello.txt` ; dans Windows PowerShell, utilisez `Get-Content hello.txt`. Une compilation initiale peut aussi afficher séparément des messages de progression variables du Toolchain.

<a id="getting-started--handle-each-result"></a>
Pour produire un diagnostic utile dans une application, examinez le [Result](/docs/reference/standard/types/result/) en échec et comparez son [ErrorIdentity](/docs/reference/standard/types/erroridentity/) à [already_exists](/docs/reference/files/errors/already_exists/). Le guide de [gestion des erreurs](/docs/domains/files/#error-handling) développe cette méthode sans comparer le texte des messages. Une écriture échouée peut avoir des effets partiels ; la création exclusive évite de remplacer une destination préexistante, sans rendre chaque échec transactionnel.

<a id="getting-started--use-files-in-a-native-project"></a>
### Utiliser un projet natif {#getting-started--use-a-native-project}

Placez le même **main.cpp** à côté de ce **vix.toml** :

```toml
format = 1

[project]
name = "files-intro"
cxx-standard = "c++20"

[[targets]]
name = "files-intro"
kind = "executable"
sources = ["main.cpp"]

[targets.sdk]
private = ["Files"]
```

L’exécutable utilise Files en interne : `targets.sdk.private` sélectionne donc son composant SDK. Files apporte sa dépendance publique au Standard. Une bibliothèque qui expose des types Files dans son interface publique peut avoir besoin de `targets.sdk.public`. Consultez la [référence du manifeste](/docs/toolchain/manifests/vix-toml/#field-targets-sdk) et le [guide du système de construction](/docs/toolchain/build-system/).

Utilisez [vix build](/docs/toolchain/commands/build/) pour construire la cible, puis [vix run](/docs/toolchain/commands/run/) dans un répertoire de projet où **hello.txt** est absent :

```bash
vix build
vix run
```

La sortie vérifiée du programme exécuté par `vix run` est :

```text
Hello from Vix!
```

Les messages de compilation et d’édition de liens dépendent de l’environnement et peuvent apparaître séparément. L’exécution crée le même **hello.txt**. Le [tutoriel de projet](/learn/first-project/) explique les artefacts produits et le parcours natif ; les guides [Chemins](/docs/domains/files/#paths) et [Propriété des ressources](/docs/domains/files/#resource-ownership) poursuivent l’apprentissage de Files.

`vix::print` n’est pas disponible pour les cibles Android et WASI dans Vix 3.0.2 ; les opérations Files ont leur propre périmètre de [prise en charge des plateformes](/docs/domains/files/#platform-support).

<a id="getting-started--source-code"></a><a id="getting-started--related-documentation"></a>
