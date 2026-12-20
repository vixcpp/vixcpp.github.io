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
| Plateformes | Cet en-tête refuse Android et WASI dans le code source examiné. |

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

- [Print.hpp : déclaration et implémentation publiques](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Print.hpp#L267)

## Documentation associée

- [Présentation du Standard](/docs/standard/)
- [Entrées et sorties](/docs/standard/input-output/)
