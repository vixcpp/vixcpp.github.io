# vix::Error

**En-tête :** `<vix/Error.hpp>` · **Espace de noms :** `vix` · **Catégorie :** type valeur public

Description possédée d'un échec opérationnel. Chaque instance possède une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) ; message, contextes et cause directe facultatifs apportent des explications sans définir l'identité.

## Déclaration

```cpp
class Error
{
public:
    struct Context
    {
        std::string key;
        std::string value;
    };

    Error() = delete;
    explicit Error(ErrorIdentity identity) noexcept;
    Error(ErrorIdentity identity, std::string message);
    Error(ErrorIdentity identity, Error cause);
    Error(ErrorIdentity identity, std::string message, Error cause);
    Error(const Error &other);
    Error(Error &&) noexcept = default;
    Error &operator=(const Error &other);
    Error &operator=(Error &&) noexcept = default;
    ~Error() = default;

    [[nodiscard]] constexpr const ErrorIdentity &identity() const noexcept;
    [[nodiscard]] std::string_view message() const noexcept;
    [[nodiscard]] bool has_message() const noexcept;
    [[nodiscard]] const Error *cause() const noexcept;
    [[nodiscard]] bool has_cause() const noexcept;
    [[nodiscard]] std::span<const Context> contexts() const noexcept;
    [[nodiscard]] Error with_context(Context context) const &;
    [[nodiscard]] Error with_context(Context context) &&;
};
```

La déclaration omet la représentation privée. [`Context`](/docs/reference/standard/types/error-context/) est une structure publique imbriquée, pas un domaine d'erreur.

## Contrat

| Propriété | Comportement |
| --- | --- |
| Propriété | Les chaînes du message et des contextes sont possédées. Les copies les dupliquent ; la cause immuable est partagée. |
| Emprunts | `identity()`, `message()`, `contexts()` et `cause()` exposent des accès empruntés. Garder le propriétaire vivant et inchangé pendant leur utilisation. |
| Sécurité des threads | Les lectures constantes concurrentes d'une erreur inchangée sont sûres. Affectation, déplacement, destruction ou modification concurrente exigent une synchronisation. |
| Échec d'allocation | Certains `std::bad_alloc` durant les opérations de diagnostic contrôlées par Vix terminent ; ils ne retournent pas une autre `Error`. La construction des arguments par l'appelant échappe à cette garantie. |

## Interface publique

| Membre | Rôle |
| --- | --- |
| [`construction`](#construction) | Quatre formes avec identité, message et/ou cause. |
| [`copy_move`](#copy-move) | Copier, déplacer et affecter une erreur. |
| [`identity`](#identity) | Emprunter l'identité stable. |
| [`message`](#message), [`has_message`](#has-message) | Examiner le texte de diagnostic. |
| [`cause`](#cause), [`has_cause`](#has-cause) | Examiner la cause directe facultative. |
| [`contexts`](#contexts), [`with_context`](#with-context) | Lire ou ajouter du contexte. |

## Contrats des membres

### Construction

```cpp
Error() = delete;
explicit Error(ErrorIdentity identity) noexcept;
Error(ErrorIdentity identity, std::string message);
Error(ErrorIdentity identity, Error cause);
Error(ErrorIdentity identity, std::string message, Error cause);
```

Chaque forme exige une identité valide. La forme avec identité seule ne crée ni message, ni contexte, ni cause et c'est le seul constructeur ici déclaré `noexcept`. La forme avec message possède la chaîne reçue. Une forme avec cause conserve une copie ou une `Error` déplacée par propriété partagée immuable et peut allouer. Aucune forme ne produit automatiquement une exception, un diagnostic ou un code de sortie. `Error()` est supprimé.

### Copy Move

```cpp
Error(const Error &other);
Error(Error &&) noexcept = default;
Error &operator=(const Error &other);
Error &operator=(Error &&) noexcept = default;
```

La construction ou l'affectation par copie conserve l'identité et copie message et contextes ; la cause immuable est partagée. L'affectation par copie prépare une copie avant le remplacement : un échec d'allocation dans la partie contrôlée termine plutôt que de laisser une erreur partiellement copiée. Le déplacement transfère les ressources et est `noexcept`. L'objet déplacé reste affectable et destructible ; ne vous fiez pas à son contenu diagnostique. Les vues empruntées antérieurement peuvent être invalidées. Ces opérations ne sécurisent pas la modification concurrente.

### Identity

```cpp
[[nodiscard]] constexpr const ErrorIdentity &identity() const noexcept;
```

Retourne une référence constante au membre d'identité de cette erreur. `with_context()` ne le change pas. Ne conservez pas la référence après la durée de vie du propriétaire ; copiez la valeur d'identité au besoin. Une cause possède sa propre identité, non retournée ici.

### Message

```cpp
[[nodiscard]] std::string_view message() const noexcept;
```

Retourne une vue empruntée du message possédé par cette erreur, éventuellement vide. Elle ne prolonge pas la durée de vie du propriétaire et peut être invalidée par déplacement, affectation ou destruction. Aucun encodage universel n'est garanti et le texte ne participe pas à la comparaison des identités.

### Has Message

```cpp
[[nodiscard]] bool has_message() const noexcept;
```

Retourne vrai exactement si la chaîne du message stocké n'est pas vide. Un message explicitement vide retourne faux.

### Cause

```cpp
[[nodiscard]] const Error *cause() const noexcept;
```

Retourne un pointeur vers la cause directe immuable ou `nullptr`. Ce pointeur est emprunté à l'erreur propriétaire ; ne l'utilisez pas après destruction, affectation ou déplacement de celle-ci. Une copie peut partager le stockage de la cause sans prolonger la durée de vie documentée d'un pointeur obtenu depuis un autre propriétaire. Suivez `cause()` à répétition pour parcourir la chaîne ; aucune recherche ni agrégation automatique n'est fournie.

### Has Cause

```cpp
[[nodiscard]] bool has_cause() const noexcept;
```

Retourne vrai si une cause directe est conservée. Ne renseigne pas sur la profondeur de la chaîne.

### Contexts

```cpp
[[nodiscard]] std::span<const Context> contexts() const noexcept;
```

Retourne un `span` ordonné et emprunté des entrées de contexte. Il est vide après construction. Les clés répétées et valeurs vides sont conservées ; ce n'est pas une map. Copiez les entrées si elles doivent survivre à l'erreur. L'ajout à une erreur déplaçable, l'affectation, le déplacement ou la destruction peuvent invalider un `span` antérieur.

### With Context

```cpp
[[nodiscard]] Error with_context(Context context) const &;
[[nodiscard]] Error with_context(Context context) &&;
```

La surcharge `const &` retourne une **copie** enrichie et laisse la lvalue inchangée. La surcharge `&&` ajoute à une erreur déplaçable et la retourne par déplacement. Toutes deux conservent identité et cause et ajoutent exactement une entrée dans l'ordre d'insertion. Les chaînes appartiennent à l'erreur retournée. Aucune ne promet l'absence d'allocation ou ne valide clé et valeur. Un `std::bad_alloc` contrôlé par Vix dans leur corps termine ; la construction de l'argument `context` par valeur précède l'entrée et suit les règles C++ ordinaires. N'utilisez pas de vues périmées sur un objet déplacé ou affecté.

## Membres spéciaux

### Destructor

```cpp
~Error() = default;
```

Détruit message et contextes de cette erreur et libère sa propriété partagée de la cause. Les observations empruntées à ce propriétaire ne sont plus valables.

## Exemple

```cpp
constexpr auto invalid = vix::ErrorIdentity::define<"example.config">(1);
const vix::Error original(invalid, "invalid configuration");
const auto detailed = original.with_context({"field", "limit"});
```

Cet extrait suppose `<vix/Error.hpp>`. Le [programme complet sur le contexte](/docs/standard/errors/context-and-causes/) montre les entrées obtenues.

## Code source

- [Déclaration publique et implémentation dans l'en-tête](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/Error.hpp#L95)
- [Aide interne pour l'échec d'allocation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/detail/AllocationFailure.hpp)

## Voir aussi

- [ErrorIdentity](/docs/reference/standard/types/erroridentity/)
- [Error::Context](/docs/reference/standard/types/error-context/)
- [Propriété et durée de vie](/docs/standard/errors/ownership-and-lifetime/)
