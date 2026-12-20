# vix::files::DirectoryIterator

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [DirectoryIterator](/docs/reference/files/types/directoryiterator/)

Déclaré dans `<vix/files/DirectoryIterator.hpp>`

```cpp
class DirectoryIterator
{
public:
    DirectoryIterator() = delete;

    DirectoryIterator(const DirectoryIterator&) = delete;

    DirectoryIterator& operator=(const DirectoryIterator&) = delete;

    DirectoryIterator(DirectoryIterator&&) noexcept;

    DirectoryIterator& operator=(DirectoryIterator&&) = delete;

    ~DirectoryIterator();

    [[nodiscard]] bool is_open() const noexcept;
    [[nodiscard]] vix::Result<std::optional<DirectoryEntry>> next();
    [[nodiscard]] vix::Result<void> close();

private:
    // Owning directory state and implementation access omitted from this excerpt.
};
```

Parcourt les entrées d’un répertoire.

`DirectoryIterator` donne un accès séquentiel aux entrées immédiates d’un répertoire du système de fichiers.

Créez un itérateur avec [`vix::files::iterate()`](/docs/reference/files/functions/iterate/), puis appelez [`next()`](/docs/reference/files/types/directoryiterator/next/) de façon répétée pour obtenir les entrées.

Chaque appel à `next()` renvoie :

- Un `DirectoryEntry` si une entrée est disponible.

- `std::nullopt` lorsque le parcours est terminé.

- Une `Error` si le parcours échoue.

**Comportement du parcours.** `DirectoryIterator` visite les entrées immédiates du répertoire.

Il ne parcourt pas les sous-répertoires récursivement. Les entrées spéciales « . » et « .. » sont ignorées.

L’ordre des entrées n’est pas garanti.

Atteindre la fin du répertoire ne ferme pas automatiquement l’itérateur.

**Informations sur les entrées.** Chaque `DirectoryEntry` contient un chemin et une indication de type.

Cette indication peut désigner un fichier ordinaire, un répertoire, un lien symbolique ou un autre type.

Les indications de type ne constituent pas des métadonnées faisant autorité.

**Propriété.** `DirectoryIterator` possède exclusivement son état d’itération.

Il ne peut être ni copié ni affecté par déplacement, mais peut être construit par déplacement.

Le destructeur libère les ressources restantes.

**Gestion des erreurs.** Les échecs opérationnels sont renvoyés au moyen de [`vix::Result<T>`](/docs/standard/results-errors/).

Appeler `next()` sur un itérateur fermé ou déplacé viole le contrat et termine le processus.

**Durée de vie des ressources.** Utilisez `close()` pour libérer explicitement les ressources et observer les éventuelles erreurs de fermeture.

Sinon, le destructeur effectue le nettoyage sans signaler les erreurs de fermeture.

Le contenu du répertoire peut changer pendant le parcours. L’itérateur ne fournit pas d’instantané stable.

**Sécurité des threads.** Utilisez chaque instance d’itérateur selon une séquence coordonnée de `next()`, `close()` et transfert de propriété. L’interface publique ne définit aucun contrat pour les appels concurrents à `next()` ou à `close()` sur la même instance. Un `DirectoryEntry` distinct renvoyé par `next()` possède son chemin indépendamment. La destruction exige un accès exclusif à l’itérateur.


## Membres publics

- [`DirectoryIterator`](/docs/reference/files/types/directoryiterator/constructor/): La construction par défaut n’est pas prise en charge.
- [`operator=`](/docs/reference/files/types/directoryiterator/assignment/): L’affectation par copie n’est pas prise en charge.
- [`~DirectoryIterator`](/docs/reference/files/types/directoryiterator/destructor/): Détruit l’itérateur et libère ses ressources.
- [`is_open`](/docs/reference/files/types/directoryiterator/is_open/): Vérifie si l’itérateur est ouvert.
- [`next`](/docs/reference/files/types/directoryiterator/next/): Obtient l’entrée suivante du répertoire.
- [`close`](/docs/reference/files/types/directoryiterator/close/): Ferme l’itérateur de répertoire.

## Exemple

Étant donné un itérateur renvoyé par `iterate()`, distinguez la fin du parcours d’une erreur opérationnelle :

```cpp
auto next = iterator.next();

if (!next)
{
    // Inspect next.error(); iteration failed.
}
else if (!next.value())
{
    // No entries remain. The iterator can still be open.
}
else
{
    const auto& entry = *next.value();
    // Inspect entry before calling next() again.
}
```

Voir [répertoires](/docs/domains/files/directories/) pour un parcours complet.

## Code source

- [DirectoryIterator.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/DirectoryIterator.hpp#L132)
- [FilesPosix.cpp : parcours et fermeture sous POSIX](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L364)
- [FilesWindows.cpp : parcours et fermeture sous Windows](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L421)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Répertoires](/docs/domains/files/directories/)
