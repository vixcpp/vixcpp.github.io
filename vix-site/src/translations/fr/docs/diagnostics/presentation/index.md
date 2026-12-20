# Présentation des diagnostics et éléments probants

Les diagnostics de Vix.cpp distinguent une catégorie, une identité numérique proposée, un message propre à l’occurrence, un emplacement dans la source lorsqu’il est disponible et les éléments conservés. Un code précis désigne uniquement une situation pour laquelle son classificateur dispose d’éléments suffisants. Les codes génériques comme [`C0000`](/docs/diagnostics/C0000/), [`P0000`](/docs/diagnostics/P0000/) et [`R0000`](/docs/diagnostics/R0000/) sont des replis fidèles aux faits, et non des occasions manquées de deviner une cause. Les 38 attributions actuelles du catalogue restent provisoires dans l’attente de la revue du responsable ; elles ne constituent pas une norme publique de numérotation figée.

## Lire un diagnostic

L’en-tête indique la gravité et l’identité, par exemple `warning[C5001]` ([C5001](/docs/diagnostics/C5001/)). Un emplacement rapporté commence par `-->`. Un extrait de source et un soulignement n’apparaissent que si le moteur de présentation dispose d’une ligne de source vérifiée et d’une convention de colonne en octets. Une colonne inconnue, des tabulations, une incertitude sur la largeur Unicode ou une source modifiée ne justifient pas l’invention d’un indicateur de position. Les chemins situés dans le projet courant sont affichés par rapport à sa racine lorsque cette réduction n’est pas ambiguë ; les éléments structurés conservent le chemin d’origine, que la sortie détaillée peut afficher.

Les notes d’instanciation et de substitution du compilateur restent associées au constat principal concerné. Une véritable note du compilateur apparaît sous la forme `= note:` ; les autres emplacements associés conservent leur rôle, par exemple allocation, accès incompatible ou candidat. Des erreurs et avertissements distincts ne sont pas fusionnés simplement parce que leur ligne principale et leur message correspondent. Deux instanciations d’un modèle sur la même ligne source peuvent notamment produire deux avertissements dotés de contextes différents.

Le programme suivant comporte deux instanciations du même modèle. Avec la CLI `vix 3.0.0-dev.127227c` installée, GCC et `-Wall -Wextra` sur Linux x86-64, `vix build template-check.cpp -c -Wall -Wextra` s’est terminé avec le code 0 et a affiché les avertissements suivants :

```cpp
template <class T>
T calculate(T value)
{
    T unused = value;
    return value;
}

int main()
{
    const int whole = calculate(1);
    const double fractional = calculate(2.0);
    return whole + static_cast<int>(fractional);
}
```

```console
Compiling template-check 0.06s
warning[C5001]: unused variable ‘unused’ [-Wunused-variable]
  --> template-check.cpp:4:7
  |
4 |     T unused = value;
  |       ^~~~~~
  = note: In instantiation of ‘T calculate(T) [with T = int]’
  = note: required from here
  --> template-check.cpp:10:32
  = help: Use or remove the reported definition if appropriate.
warning[C5001]: unused variable ‘unused’ [-Wunused-variable]
  --> template-check.cpp:4:7
  |
4 |     T unused = value;
  |       ^
  = note: In instantiation of ‘T calculate(T) [with T = double]’
  = note: required from here
  --> template-check.cpp:11:40
  = help: Use or remove the reported definition if appropriate.
Finished debug build in 0.11s
Output ./template-check
```

Le temps d’exécution et le libellé du compilateur peuvent varier. Les deux avertissements renvoient à la ligne 4, mais leurs notes d’instanciation désignent des appels différents. Le second soulignement suit les éléments fournis par le compilateur ; Vix n’invente pas une plage plus large.

`= help:` propose une aide fondée sur les éléments disponibles, pas une modification automatique garantie. Si les éléments n’établissent pas un en-tête manquant, un accès par pointeur nul, un interblocage ou l’absence d’un paquet dans le Registre, le moteur conserve les informations d’origine du compilateur ou de l’exécution et évite cette conclusion plus précise. Un signal de processus ne constitue pas, à lui seul, un diagnostic de sûreté mémoire. L’attribution authentifiée à un outil de détection exige des éléments provenant de l’invocation contrôlée ; une sortie stderr arbitraire de l’application ressemblant à un tel rapport n’est pas acceptée comme preuve.

## Couleur et flux

Sur un terminal compatible, les en-têtes d’erreur et les soulignements principaux sont rouges, ceux des avertissements sont jaunes, les flèches de source, numéros de ligne, marges et notes sont bleus, et les libellés d’aide sont cyan. Le texte des messages et le code source gardent la couleur de premier plan habituelle du terminal. `NO_COLOR` et les sorties redirigées produisent du texte brut, sans commande de déplacement du curseur ni séquence d’échappement. Le moteur d’affichage de l’activité de Vix.cpp termine son affichage avant qu’un diagnostic ou le programme utilisateur écrive dans ses flux.

Les octets de contrôle non fiables présents dans les champs du diagnostic sont échappés. stdout et stderr de l’application conservent chacun leur identité de flux et ne sont pas transformés silencieusement en diagnostic sémantique. Un code de sortie non nul de l’application ne constitue pas automatiquement un échec de la chaîne d’outils Vix.cpp.

## Éléments détaillés et limites

`--verbose` expose l’origine disponible, l’identité du problème sous-jacent, la base de l’attribution, les références aux éléments conservés et un contexte plus complet du compilateur. Il ne transforme pas une cause déduite en cause vérifiée. La sortie capturée et les données du moteur de présentation ont des limites explicites ; lorsque les éléments sont incomplets, le diagnostic doit l’indiquer. La limite acceptée du transport combiné ASan/UBSan peut laisser une sortie UBSan brute authentique sans identité Vix.cpp spécialisée. Le libellé du compilateur diffère également entre GCC, Clang et les formes non prises en charge ; un repli générique conserve le constat réel quand une classification ne peut être justifiée.

## Code source

- [Presentation.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/Presentation.cpp) présente la gravité, les emplacements, les notes et les champs de sortie.
- [CompilerRulePresentation.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/CompilerRulePresentation.cpp) fournit l’aide propre au compilateur et participe à la présentation des classifications.
- [SanitizerDiagnostic.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/SanitizerDiagnostic.cpp) classe les constats corroborés des outils de détection.

## Documentation associée

- [Index des diagnostics](/docs/diagnostics/)
- [Classification des diagnostics](/docs/diagnostics/classification/)
- [C5001: Unused definition warning](/docs/diagnostics/C5001/)
