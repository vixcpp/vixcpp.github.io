## Propager les issues de Completion {#propagation}

Une couche supérieure doit décider ce que chaque issue terminale signifie pour son propre travail. Elle peut retourner la valeur réussie, préserver une Error ou propager l'annulation. Completion ne fournit ni `map()`, ni `and_then()`, ni `or_else()`, ni `when_all()`, ni réessai ou rollback automatique.

```text
Charger les données
├── Failure   → préserver ou enrichir l'Error
├── Cancelled → arrêter selon le contrat de l'opération supérieure
└── Success   → traiter les données
                ├── Failure   → traiter ou propager
                ├── Cancelled → tenir compte des effets du chargement
                └── Success   → publier la valeur finale
```

L'exemple suivant rend chaque branche visible. Il emploie un calcul défini par l'application, sans prétendre être une opération d'un Domain.

**main.cpp**

```cpp
#include <vix/Completion.hpp>
#include <vix/Print.hpp>

constexpr auto missing_data = vix::ErrorIdentity::define<"example.pipeline">(1);

vix::Completion<int> load(int mode)
{
    if (mode == 1)
    {
        return vix::Error(missing_data, "data unavailable");
    }
    if (mode == 2)
    {
        return vix::Completion<int>::cancelled();
    }
    return 10;
}

vix::Completion<int> process(int value, int mode)
{
    if (mode == 3)
    {
        return vix::Error(missing_data, "processing failed");
    }
    if (mode == 4)
    {
        return vix::Completion<int>::cancelled();
    }
    return value * 2;
}

vix::Completion<int> execute(int mode)
{
    auto loaded = load(mode);
    if (loaded.status() == vix::CompletionStatus::Failure)
    {
        return loaded.error();
    }
    if (loaded.status() == vix::CompletionStatus::Cancelled)
    {
        return vix::Completion<int>::cancelled();
    }

    auto processed = process(loaded.take(), mode);
    if (processed.status() == vix::CompletionStatus::Failure)
    {
        return processed.error();
    }
    if (processed.status() == vix::CompletionStatus::Cancelled)
    {
        return vix::Completion<int>::cancelled();
    }
    return processed.take();
}

int main()
{
    for (int mode = 0; mode < 5; ++mode)
    {
        auto completion = execute(mode);
        switch (completion.status())
        {
        case vix::CompletionStatus::Success:
            if (!vix::print("Success", completion.take()))
            {
                return 1;
            }
            break;
        case vix::CompletionStatus::Failure:
            if (!vix::print("Failure", completion.error().message()))
            {
                return 1;
            }
            break;
        case vix::CompletionStatus::Cancelled:
            if (!vix::print("Cancelled"))
            {
                return 1;
            }
            break;
        }
    }
    return 0;
}
```

**Terminal**

```console
$ vix main.cpp
Success 20
Failure data unavailable
Cancelled
Failure processing failed
Cancelled
```

`load()` et `process()` retournent des issues terminales. Dans les deux derniers cas, le chargement a déjà réussi ; un vrai chargement peut avoir laissé des effets observables. Retourner Cancelled depuis `execute()` ne les annule pas. Si une nouvelle Error de niveau supérieur est nécessaire, conserver l'Error initiale comme [cause](/fr/docs/standard/errors/#context-and-causes). Ne pas renommer un Failure en Cancelled pour éviter de le traiter. Un `Completion<Result<U>>` intentionnel peut porter les rapports individuels d'un lot réussi, mais le Success externe signifie seulement que le traitement global a atteint son propre objectif.
