## Modèles pratiques {#practical-patterns}

Le même modèle d'Error convient à un compilateur, à un outil de construction, à une application en ligne de commande ou à une bibliothèque native. [L'exemple de configuration](/docs/standard/errors/#propagation-and-enrichment) introduit deux couches : l'analyse identifie un entier invalide ; le chargement identifie une configuration inutilisable et conserve la cause issue de l'analyse. N'ajoutez une couche que lorsqu'elle possède un contrat public distinct.

```text
Construire le projet             → example.build:1
└── Charger la configuration     → example.config:1
    └── Analyser la configuration → example.parse:1
        └── Lire la source       → example.files:1
```

À chaque frontière, demandez-vous si l'identité actuelle a du sens pour l'appelant suivant. Si oui, propagez-la ou ajoutez un contexte comme `target=app`. Sinon, construisez une nouvelle `Error` dont le domaine appartient à la couche suivante et conservez l'ancienne comme cause. Un compilateur peut retenir un chemin source et une ligne en contexte ; un outil système peut retenir le nom de l'opération. Ce sont des chaînes descriptives, pas des enregistrements typés ou validés automatiquement.

Traitez localement un échec attendu seulement si le repli est valide. L'absence d'un fichier de configuration facultatif peut être admissible si l'application définit explicitement des valeurs par défaut ; un fichier requis mal formé ne doit pas être traité de la même façon. Avant le signalement, choisissez les contextes adaptés au destinataire et imposez des limites aux textes non fiables.

Pour la construction et le parcours exécutables, voir [propagation](/docs/standard/errors/#propagation-and-enrichment) et [signalement](/docs/standard/errors/#reporting). Pour les véritables identités de fichiers, utilisez la [référence Files](/docs/reference/files/errors/) ; les domaines d'exemple de ce chapitre sont définis par l'application et ne prétendent pas être des identités de l'API Files.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

#include <charconv>
#include <string>
#include <string_view>
#include <system_error>
#include <utility>

constexpr auto invalid_count = vix::ErrorIdentity::define<"example.parse">(1);
constexpr auto load_failed = vix::ErrorIdentity::define<"example.config">(1);
constexpr auto build_failed = vix::ErrorIdentity::define<"example.build">(1);

vix::Result<int> parse_count(std::string_view text)
{
    int count = 0;
    const auto parsed = std::from_chars(text.data(), text.data() + text.size(), count);
    if (parsed.ec != std::errc{} || parsed.ptr != text.data() + text.size() || count <= 0)
    {
        return vix::Error(invalid_count, "worker count must be positive");
    }
    return count;
}

vix::Result<int> load_config(std::string_view contents)
{
    auto parsed = parse_count(contents);
    if (!parsed)
    {
        return vix::Error(load_failed, "configuration rejected", parsed.error().with_context({"field", "workers"}));
    }
    return parsed.take();
}

vix::Result<std::string> build_project(std::string_view contents)
{
    auto count = load_config(contents);
    if (!count)
    {
        return vix::Error(build_failed, "build stopped", count.error().with_context({"path", "project.vix"}));
    }
    return std::string("workers=") + std::to_string(count.value());
}

int main()
{
    auto success = build_project("4");
    auto failure = build_project("many");
    if (!success || failure) return 2;
    if (!vix::print(success.value())) return 1;
    for (const vix::Error *current = &failure.error(); current != nullptr; current = current->cause())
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
workers=4
example.build:1 build stopped
example.config:1 configuration rejected
  path=project.vix
example.parse:1 worker count must be positive
  field=workers
```

Le programme utilise un texte de configuration fourni, pas une opération sur le système de fichiers ; `project.vix` est un contexte de diagnostic dans cet exemple. L'analyseur, le chargeur et le constructeur prennent chacun une décision explicite. Le chemin de réussite retourne une valeur. En cas d'échec, chaque couche conserve sa propre identité et l'erreur précédente comme cause. Le parcours final affiche la chaîne pendant que le `Result` échoué en reste propriétaire.
