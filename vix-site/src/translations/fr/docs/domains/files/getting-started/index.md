# Premiers pas

Ce programme crée un fichier, le relit et affiche son contenu. Exécutez-le dans un nouveau répertoire afin que le chemin utilisé appartienne à l’exemple.

## Premier programme

Enregistrez ce code dans `main.cpp` :

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

#include <cstdio>
#include <string_view>

bool report(std::string_view message)
{
    return std::fwrite(message.data(), 1, message.size(), stderr) == message.size() &&
           std::fputc('\n', stderr) != EOF;
}

int main()
{
    using namespace vix::files;

    auto path = Path::from_utf8("hello.txt");
    if (!path)
    {
        report(path.error().message());
        return 1;
    }

    auto written = write_utf8(path.value(), "Hello from Vix!", WriteOptions::create_new());
    if (!written)
    {
        if (written.error().identity() == errors::already_exists)
        {
            report("hello.txt already exists");
        }
        else
        {
            report(written.error().message());
        }
        return 1;
    }

    auto content = read_utf8(path.value(), ReadLimit{1024});
    if (!content)
    {
        report(content.error().message());
        return 1;
    }

    return vix::print(content.value()) ? 0 : 1;
}
```

```console
$ vix main.cpp
Hello from Vix!
```

[`Path::from_utf8()`](/docs/reference/files/types/path/from_utf8/) valide l’écriture UTF-8 du chemin sans accéder au système de fichiers. Le chemin relatif est résolu par rapport au répertoire de travail du processus lorsqu’une opération l’utilise. [`WriteOptions::create_new()`](/docs/reference/files/types/writeoptions/create_new/) construit une politique de création exclusive. [`write_utf8()`](/docs/reference/files/functions/write_utf8/) applique cette politique et vérifie le résultat de la fermeture après l’écriture. [`read_utf8()`](/docs/reference/files/functions/read_utf8/) accepte au plus 1 024 octets, valide le contenu et renvoie une chaîne. La limite de lecture ne borne pas la mémoire totale du processus.

Le programme utilise [`vix::print()`](/docs/standard/input-output/) pour la sortie standard et réserve la sortie d’erreur aux diagnostics. Il vérifie le résultat de `print()`, car la sortie peut échouer. `Print.hpp` n’est pas disponible sur Android ni WASI dans les en-têtes du Standard examinés ; les applications ciblant ces plateformes doivent utiliser une interface de sortie disponible.

## Exécuter avec le Toolchain natif

La transcription ci-dessus utilise l’exécution directe d’un fichier source avec la CLI installée. Elle montre la sortie standard du programme ; si le résultat n’est pas dans le cache, le Toolchain peut aussi afficher la progression de la compilation sur la sortie d’erreur. La première exécution réussie laisse un fichier `hello.txt` contenant les 15 octets UTF-8 de ce texte. Une seconde exécution affiche `hello.txt already exists` sur la sortie d’erreur et se termine avec le code un. Elle ne remplace pas le fichier. Utilisez un nouveau répertoire d’exemple pour répéter la création réussie.

La commande native utilise le SDK Vix installé. Sa bibliothèque Files doit être présente et compatible avec la CLI. La révision du code source documentée ici peut différer du SDK installé localement ; la page [Plateformes prises en charge](/docs/domains/files/platform-support/) explique cette distinction. Consultez les guides [exécution directe d’un fichier source](/learn/first-program/) et [projet natif](/learn/first-project/) pour les autres modes de construction.

## Utiliser Files dans un projet natif

Pour un projet contenant le même `main.cpp`, placez à côté ce manifeste de format 1 vérifié sous le nom `vix.toml` :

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

Le composant SDK `Files` fournit les en-têtes et la bibliothèque Files, avec leur dépendance au Standard. Lancez `vix build` pour produire l’exécutable, puis `vix run` pour le construire si nécessaire et l’exécuter. L’exemple utilise toujours une création exclusive : exécutez donc le projet dans un répertoire où `hello.txt` n’existe pas. Les tests sont déclarés séparément dans `vix.toml` et exécutés avec [`vix test`](/docs/toolchain/commands/test/) ; l’exemple ci-dessus n’en déclare aucun. La [référence du manifeste](/docs/toolchain/manifests/vix-toml/) définit les champs et les relations entre les cibles.

## Traiter chaque résultat

Chaque opération Files de cet exemple renvoie un [`vix::Result`](/docs/standard/results-errors/). Vérifiez-le avant d’appeler `value()` ou `error()`. La comparaison avec [`errors::already_exists`](/docs/reference/files/errors/already_exists/) détermine la réaction à adopter ; le texte du message de diagnostic n’est pas une identité stable. Une écriture réussie signifie que les octets ont été transférés et que la fermeture a réussi. Elle ne garantit pas la persistance des données en cas de panne d’alimentation. Si l’écriture échoue après la création, un fichier partiel peut subsister.

Poursuivez avec [Chemins](/docs/domains/files/paths/), [Propriété des ressources](/docs/domains/files/resource-ownership/), [Gestion des erreurs](/docs/domains/files/error-handling/) et la [référence de l’API Files](/docs/reference/files/).

## Code source

- [Files.hpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Files.hpp) déclare les opérations utilisées dans ce programme.
- [FilesCommon.cpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesCommon.cpp) implémente les chemins communs de lecture et d’écriture UTF-8.

## Documentation associée

- [Chemins](/docs/domains/files/paths/) explique la construction des chemins.
- [Propriété des ressources](/docs/domains/files/resource-ownership/) explique les handles renvoyés par d’autres opérations.
