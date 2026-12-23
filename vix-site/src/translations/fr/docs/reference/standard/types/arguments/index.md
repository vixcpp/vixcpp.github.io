# vix::Arguments

**En-tête :** `<vix/Args.hpp>` · **Espace de noms :** `vix`

## Déclaration

Extrait de l’interface publique ; les corps des fonctions définies dans l’en-tête et les pointeurs privés sont omis.

```cpp
class Arguments
{
public:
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

    Arguments(int argc, char **argv) noexcept;
    [[nodiscard]] std::size_t size() const noexcept;
    [[nodiscard]] bool empty() const noexcept;
    [[nodiscard]] std::string_view program() const noexcept;
    [[nodiscard]] std::string_view operator[](std::size_t index) const noexcept;
    [[nodiscard]] iterator begin() const noexcept;
    [[nodiscard]] iterator end() const noexcept;
};
```

Vue empruntée des arguments de l’utilisateur transmis à `main`.

`argc` et `argv` restent la propriété de l’appelant. `size()` exclut `argv[0]` ; `program()` en donne une vue. Les `string_view` et les itérateurs retournés exigent que le stockage des arguments d’origine reste valide et inchangé. Des métadonnées invalides, une entrée nulle consultée, un index hors limites ou un accès invalide à un itérateur terminent le processus. Aucune analyse des options n’est effectuée.

La vue elle-même est copiable : sa copie conserve le même pointeur emprunté et ne prolonge pas la durée de vie de `argv`. Retourner ou stocker une copie n’est valide que tant que le tableau de pointeurs et les chaînes consultées restent en vie.

## Contrat

| Aspect | Comportement |
| --- | --- |
| Paramètres | `argc` et `argv` provenant d’un point d’entrée `main` valide. |
| Retour et état | `size()` compte seulement les arguments de l’utilisateur ; `program()` donne une vue du nom du programme ; l’indexation et l’itération produisent des `std::string_view`. |
| Préconditions | Le tableau d’arguments d’origine et les entrées consultées doivent être valides ; un dépassement des limites ou une entrée nulle termine le processus. |
| Propriété et durée de vie | La vue et l’itérateur ne possèdent ni `argv` ni ses chaînes. Gardez ce stockage en vie et inchangé pendant l’utilisation des vues. |
| Sûreté entre threads | Les lectures concurrentes sont sûres tant que `argv` reste inchangé ; synchronisez toute modification externe. |
| Exceptions et allocations | Les opérations publiques sont `noexcept` et ne copient ni n’allouent les chaînes d’arguments. |

## Interface publique

| Membre | Déclaration et comportement |
| --- | --- |
| [`Arguments`](#arguments) | `Arguments(int argc, char** argv) noexcept` : stocke une vue empruntée ; rejette un `argc` négatif ou un `argv` nul avec un `argc` positif. |
| [`size`](#size) | `std::size_t size() const noexcept` : nombre d’arguments de l’utilisateur, sans le nom du programme. |
| [`empty`](#empty) | `bool empty() const noexcept` : indique l’absence d’arguments de l’utilisateur. |
| [`program`](#program) | `std::string_view program() const noexcept` : vue de `argv[0]`, ou vue vide si `argc == 0`. |
| [`operator_index`](#operator-index) | `std::string_view operator[](std::size_t index) const noexcept` : argument de l’utilisateur indexé à partir de zéro ; un index hors limites ou une entrée nulle termine le processus. |
| [`begin`](#begin) | `iterator begin() const noexcept` : premier argument de l’utilisateur ; plage vide si `argc == 0`. |
| [`end`](#end) | `iterator end() const noexcept` : position après le dernier argument de l’utilisateur. |

## Contrats des membres

### Arguments

`Arguments(int argc, char** argv) noexcept`

Stocke une vue empruntée ; rejette un `argc` négatif ou un `argv` nul avec un `argc` positif.

### Size

`std::size_t size() const noexcept`

Nombre d’arguments de l’utilisateur, sans le nom du programme.

### Empty

`bool empty() const noexcept`

Indique l’absence d’arguments de l’utilisateur.

### Program

`std::string_view program() const noexcept`

Vue de `argv[0]`, ou vue vide si `argc == 0`.

### Operator Index

`std::string_view operator[](std::size_t index) const noexcept`

Argument de l’utilisateur indexé à partir de zéro ; un index hors limites ou une entrée nulle termine le processus.

### Begin

`iterator begin() const noexcept`

Premier argument de l’utilisateur ; plage vide si `argc == 0`.

### End

`iterator end() const noexcept`

Position après le dernier argument de l’utilisateur.

## Exemple

Dans `main(int argc, char **argv)`, l’itération exclut le nom du programme :

```cpp
vix::Arguments arguments(argc, argv);

for (std::string_view argument : arguments)
{
    // Use the borrowed view while argv remains valid.
}
```

Utilisez `arguments.program()` pour `argv[0]` ; voir [arguments de la ligne de commande](/docs/standard/arguments/).

## Code source

- [Args.hpp : déclaration publique et implémentation dans l’en-tête](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/Args.hpp#L48)

## Documentation associée

- [Présentation de Standard](/docs/standard/)
- [Référence API de Standard](/docs/reference/standard/)
- [Concept et exemple complet](/docs/standard/arguments/)
