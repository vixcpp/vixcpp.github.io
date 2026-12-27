# vix::print()

**En-tête :** `<vix/Print.hpp>` · **Espace de noms :** `vix`

```cpp
template <typename... Values>
bool print(const Values &...values) noexcept;
```

Écrit les valeurs prises en charge sur la sortie standard, séparées par des espaces et suivies d’un saut de ligne. Renvoie `false` si cet appel détecte un échec d’écriture. Les appels sont sérialisés par son propre mutex et la sortie est préparée par blocs de taille bornée. Un type non pris en charge provoque une erreur de compilation ; la sortie n’est pas automatiquement vidée au retour de la fonction. Cet en-tête ne prend pas en charge Android ni WASI.

## Contrat

| Aspect | Comportement |
| --- | --- |
| Paramètre | `const Values&...` ; chaque valeur doit correspondre à une forme de scalaire, de chaîne ou de conteneur fini prise en charge. |
| Valeur de retour | `bool` : `true` si tous les octets ont été acceptés dans le flux C de la sortie standard sans erreur détectée pendant cet appel. |
| Formatage | Un espace sépare les valeurs de premier niveau ; chaque appel se termine par un saut de ligne, même sans argument. Les chaînes imbriquées sont échappées et entourées de guillemets. |
| Échec | Un échec d’écriture ou le dépassement de la profondeur d’imbrication renvoie `false`, éventuellement après l’écriture d’un préfixe. Sous POSIX, un tube fermé conserve le comportement du processus vis-à-vis des signaux. Les types non pris en charge provoquent une erreur de compilation. |
| Propriété | Les valeurs sont empruntées pendant l’appel ; les chaînes C doivent être valides et terminées. |
| Sûreté des threads | Les appels à `vix::print` sont sérialisés entre eux ; les autres écritures sur la sortie standard ne sont pas coordonnées. |
| Plateformes | Cet en-tête refuse Android et WASI dans Vix 3.0.2. |

## Exemple

```cpp
bool written = vix::print("count:", 3);
if (!written)
{
    // The call detected an output failure; some prefix may have been written.
}
```

Ce fragment écrit sur la sortie standard du processus courant. La valeur `true` ne prouve pas qu’un consommateur en aval a reçu les octets. Voir [Entrées et sorties](/docs/standard/input-output/) pour le comportement du formatage.

## Code source

- [Print.hpp : déclaration et implémentation publiques](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/Print.hpp#L267)

## Documentation associée

- [Présentation du Standard](/docs/standard/)
- [Entrées et sorties](/docs/standard/input-output/)

## Branche de développement (`next`, Vix 3.0.3)

L’[implémentation en développement](https://github.com/vixcpp/vix/blob/df6e3412dee0113b9ea91dc335aa8ebd130a566b/standard/include/vix/Print.hpp) ajoute les tableaux natifs bornés, `forward_list`, les conteneurs séquentiels avec allocateur, les ensembles et dictionnaires ordonnés ou non, les paires, tuples, optionnels, variantes, énumérations, `std::byte`, les adresses de pointeurs d’objets, `nullptr` et le texte UTF-8 de C++20. Les comportements existants des scalaires, du texte étroit, du tampon, de la synchronisation et des erreurs sont conservés.

| Forme | Représentation |
| --- | --- |
| Tableau natif, séquence ou ensemble fini | `[1, 2, 3]` dans l’ordre d’itération |
| Dictionnaire | `{"x": 10}` dans l’ordre d’itération, sans supprimer les clés dupliquées |
| Paire ou tuple | `(10, 20)` ou `(42, true, "Vix")` |
| Optionnel | `optional(42)` ou `nullopt` |
| Variante | `variant[0](42)` ou `<valueless>` |
| Énumération ou `std::byte` | Valeur sous-jacente décimale ou octet décimal non signé |
| Pointeur nul | `<null>` |

Les pointeurs d’objets et `void*` affichent une adresse sans déréférencement. Un `char8_t` isolé affiche la valeur numérique de son unité de code. Le texte étroit et `char8_t` émet les octets fournis sans validation UTF-8 ni transcodage ; les entrées bornées conservent les octets NUL internes, et le texte imbriqué est cité et échappé. Les pointeurs de chaînes C non nuls doivent être terminés. Les textes larges, UTF-16 et UTF-32, les pointeurs de fonctions ou de membres, les objets arbitraires et les plages non bornées restent non pris en charge. Ce comportement en développement ne fait pas partie de la version publiée Vix 3.0.2.
