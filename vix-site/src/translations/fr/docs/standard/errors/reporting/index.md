## Signaler les erreurs {#reporting}

Vix stocke les informations d'erreur ; il n'impose ni formatage, ni journalisation, ni politique de sortie. Commencez un diagnostic avec [`identity().domain()`](/docs/reference/standard/types/erroridentity/#domain), [`identity().code()`](/docs/reference/standard/types/erroridentity/#code) et [`message()`](/docs/reference/standard/types/error/#message). Ajoutez ensuite les contextes utiles et, si nécessaire, parcourez la chaîne des causes. Chaque pointeur est emprunté à l'erreur propriétaire courante.

**main.cpp**

```cpp
#include <vix/Error.hpp>
#include <vix/Print.hpp>

#include <string>
#include <utility>

int main()
{
    constexpr auto read_failed = vix::ErrorIdentity::define<"example.files">(1);
    constexpr auto build_failed = vix::ErrorIdentity::define<"example.build">(1);
    vix::Error failure(build_failed, "build stopped", vix::Error(read_failed, "source unavailable"));
    failure = std::move(failure).with_context({"target", "app"});
    for (const vix::Error *current = &failure; current != nullptr; current = current->cause())
    {
        const std::string line = std::string(current->identity().domain()) + ":" +
                                 std::to_string(current->identity().code()) + " " + std::string(current->message());
        if (!vix::print(line)) return 1;
        for (const auto &entry : current->contexts())
        {
            if (!vix::print("  " + entry.key + "=" + entry.value)) return 1;
        }
    }
    return 0;
}
```

**Terminal**

```console
$ vix main.cpp
example.build:1 build stopped
  target=app
example.files:1 source unavailable
```

La première ligne identifie l'échec de la couche de construction ; la dernière identifie sa cause dans la couche de fichiers. Une application plus complexe peut ajouter d'autres couches, mais doit imposer ses propres limites au nombre et à la taille des contextes et causes avant de construire ou d'afficher des diagnostics non fiables.

L'exemple utilise [`vix::print()`](/docs/reference/standard/functions/print/) pour une sortie ordinaire sur stdout. Un diagnostic de CLI destiné à stderr peut utiliser une interface C ou C++ adaptée, puis choisir un code de sortie. Error n'a ni `print()`, ni `to_string()`, ni sérialisation JSON, ni trace de pile ou localisation source automatique.

Messages et contextes peuvent contenir des chemins privés, identifiants de compte, données de requête ou secrets. `Error` ne les classe ni ne les masque. N'émettez pas automatiquement une chaîne entière dans un journal public ou une réponse distante. Choisissez les champs selon leur destinataire et évitez d'inscrire des secrets dans les contextes.
