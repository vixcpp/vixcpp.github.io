## Créer des erreurs {#creating}

Une [`Error`](/docs/reference/standard/types/error/) commence toujours par une identité valide. Il n'existe ni constructeur par défaut ni `Error` représentant une réussite. Les quatre constructeurs couvrent les combinaisons suivantes : identité seule ; identité et message ; identité et cause ; identité, message et cause.

**Extraits — formes de construction :**

```cpp
constexpr auto failed = vix::ErrorIdentity::define<"example.config">(1);
vix::Error bare(failed);
vix::Error explained(failed, "configuration rejected");
vix::Error translated(failed, bare);
vix::Error detailed(failed, "configuration rejected", bare);
```

L'extrait suppose `<vix/Error.hpp>`. Le message est copié ou déplacé dans un `std::string` possédé. La cause est une valeur `Error` copiée ou déplacée sous propriété partagée immuable ; ce n'est pas simplement un pointeur emprunté. Le constructeur avec identité seule est `explicit` et `noexcept` ; il ne faut pas attribuer cette garantie d'exception aux autres constructeurs. Construire une cause peut allouer. La construction des arguments avant l'entrée dans Vix suit les règles C++ ordinaires.

Pour comparer par exécution l'absence de message, le texte vide et le texte non vide, poursuivez avec [les messages](/docs/standard/errors/#messages). Pour une cause, voir [contexte et causes](/docs/standard/errors/#context-and-causes). Construire une `Error` ne produit pas automatiquement un [`Result`](/docs/reference/standard/types/result/) échoué, un affichage sur stderr ou un arrêt du processus.
