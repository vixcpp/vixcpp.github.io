# vix::Arguments::iterator

**En-tête :** `<vix/Args.hpp>` · **Espace de noms :** `vix` · **Type propriétaire :** [`Arguments`](/docs/reference/standard/types/arguments/)

## Déclaration

Extrait de l’interface publique ; les corps des fonctions définies dans l’en-tête et les pointeurs privés sont omis.

```cpp
class iterator
{
public:
    using value_type = std::string_view;
    using difference_type = std::ptrdiff_t;
    using iterator_concept = std::forward_iterator_tag;
    using iterator_category = std::forward_iterator_tag;

    iterator() noexcept = default;
    iterator(char *const *position, char *const *end) noexcept;
    [[nodiscard]] value_type operator*() const noexcept;
    iterator &operator++() noexcept;
    iterator operator++(int) noexcept;
    friend bool operator==(const iterator &, const iterator &) noexcept = default;
};
```

Itérateur direct sur les chaînes d’arguments empruntées.

L’itérateur construit par défaut est vide. Déréférencer ou avancer un itérateur vide ou placé à la fin termine le processus. Le stockage `argv` sous-jacent doit rester en vie plus longtemps que chaque vue retournée.

## Contrat

| Aspect | Comportement |
| --- | --- |
| Valeur de retour | Le déréférencement produit un `std::string_view` emprunté ; la préincrémentation et la postincrémentation avancent parmi les arguments de l’utilisateur. |
| Préconditions | Déréférencer ou incrémenter exige un itérateur qui n’est pas à la fin et un pointeur courant valide. |
| Propriété et durée de vie | Les itérateurs conservent des positions de pointeur dans le tableau `argv` possédé par l’appelant. |
| Sûreté entre threads | Les lectures indépendantes exigent un stockage `argv` stable ; toute modification nécessite une synchronisation. |
| Échec | Un déréférencement ou une incrémentation invalide termine le processus ; aucune valeur d’erreur récupérable n’est retournée. |

## Interface publique

| Membre | Déclaration et comportement |
| --- | --- |
| [`iterator`](#iterator) | La construction par défaut crée un itérateur vide. Le constructeur à deux pointeurs emprunte une plage. |
| [`operator_star`](#operator-star) | `std::string_view operator*() const noexcept` : consulte l’argument courant. |
| [`operator_increment`](#operator-increment) | La préincrémentation et la postincrémentation avancent à l’argument suivant ; avancer au-delà de la fin termine le processus. |
| [`operator_equal`](#operator-equal) | `bool operator==(const iterator&, const iterator&) noexcept` : compare les positions des itérateurs. |

## Contrats des membres

### Iterator

```cpp
iterator() noexcept = default;

iterator(char *const *position, char *const *end) noexcept;
```

Construit un itérateur vide ou un itérateur sur la plage de pointeurs sous-jacente.

### Operator Star

`std::string_view operator*() const noexcept`

Consulte l’argument courant.

### Operator Increment

```cpp
iterator &operator++() noexcept;

iterator operator++(int) noexcept;
```

Avance à l’argument suivant ; avancer au-delà de la fin termine le processus.

### Operator Equal

`bool operator==(const iterator&, const iterator&) noexcept`

Compare les positions des itérateurs.

## Alias de l’itérateur

`value_type` vaut `std::string_view` ; `difference_type` vaut `std::ptrdiff_t` ; `iterator_concept` et `iterator_category` valent tous deux `std::forward_iterator_tag`.

## Exemple

Pour une vue `vix::Arguments arguments` encore valide :

```cpp
auto current = arguments.begin();

if (current != arguments.end())
{
    std::string_view first_argument = *current;
}
```

La vue obtenue par déréférencement emprunte le stockage `argv` d’origine. Comparer les itérateurs ne valide ni ne prolonge la durée de vie de ce stockage. Voir [arguments de la ligne de commande](/docs/standard/arguments/).

## Code source

- [Args.hpp : itérateur public imbriqué et implémentation dans l’en-tête](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/Args.hpp#L51)

## Documentation associée

- [Présentation de Standard](/docs/standard/)
- [Référence API de Standard](/docs/reference/standard/)
- [Concept et exemple complet](/docs/standard/arguments/)
