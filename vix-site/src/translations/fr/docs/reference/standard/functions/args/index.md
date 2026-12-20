# vix::args()

**En-tête :** `<vix/Args.hpp>` · **Espace de noms :** `vix`

```cpp
[[nodiscard]] inline Arguments args(int argc, char **argv) noexcept;
```

Renvoie une vue empruntée sur les arguments. La fonction ne copie pas les chaînes et n’analyse pas les options. Des métadonnées invalides provoquent la terminaison.

## Contrat

| Aspect | Comportement |
| --- | --- |
| Paramètres | `argc` doit être positif ou nul ; `argv` et ses entrées doivent respecter le contrat de construction public d’`Arguments`. Les paramètres ordinaires de `main()` le respectent. |
| Valeur de retour | Vue `Arguments` empruntée ; `argv[0]` est le nom du programme et n’entre pas dans le calcul de `size()`. |
| Propriété | Ni les chaînes ni le tableau de pointeurs ne sont copiés. Le stockage d’origine doit rester valide plus longtemps que la vue et les vues sur des chaînes qu’elle renvoie. |
| Échec | Des métadonnées invalides provoquent la terminaison ; cette fonction ne renvoie pas de `Result` et n’analyse pas les options. |
| Sûreté des threads | Une observation concurrente exige que le stockage de `argv` reste stable. |

## Exemple

```cpp
auto arguments = vix::args(argc, argv);
for (std::string_view value : arguments)
{
    // Use this borrowed argument while argv storage remains valid.
}
```

Ici, `argc` et `argv` sont les paramètres de `main()`. La plage exclut `argv[0]`. La page [Arguments](/docs/standard/arguments/) précise les règles d’accès par indice et de durée de vie.

## Code source

- [Args.hpp : déclaration et implémentation publiques](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Args.hpp#L136)

## Documentation associée

- [Présentation du Standard](/docs/standard/)
- [Référence d’`Arguments`](/docs/reference/standard/types/arguments/)
