## Sécurité du protocole et entrées non fiables {#protocol-security}

Une connexion Network ou TLS fournit des octets provenant d’un autre programme. La couche HTTP doit rejeter une syntaxe de message incorrecte et une délimitation ambiguë avant que l’application considère la requête comme complète. L’analyseur HTTP/1 de Vix valide les lignes initiales, les noms et valeurs des champs, `Host`, la longueur et le codage de transfert, la syntaxe des fragments, les en-têtes de fin et les budgets de message. Une requête invalide ou incomplète met fin à sa session ; elle n’est pas réinterprétée comme la requête suivante. C’est une frontière protocolaire, pas un remplacement de la validation applicative.

HTTP/1.1 permet plusieurs formes de délimitation des messages. Une ambiguïté entre `Content-Length` et `Transfer-Encoding` est rejetée, tout comme les longueurs déclarées contradictoires. Les codages de transfert non pris en charge et les champs d’en-tête de fin interdits échouent. Ces vérifications comptent lorsque plusieurs composants HTTP peuvent autrement diverger sur les frontières des messages. L’API publique n’expose pas d’analyseur arbitraire du flux réseau dont l’application pourrait réinitialiser l’état après un échec. Ne réutilisez pas une session terminée et n’essayez pas de récupérer en ignorant des octets inconnus.

`Limits` borne la syntaxe et le contenu de chaque message. Il ne limite pas le nombre total de connexions acceptées, les allocations des gestionnaires applicatifs, le travail en aval, les négociations TLS ou les tampons du noyau. Les applications de longue durée ont besoin de leur propre politique d’admission et de concurrence. Une connexion persistante peut occuper des ressources pendant son inactivité ; utilisez l’échéance d’inactivité prise en charge et une politique de fermeture explicite. Le plafond par défaut de 30 secondes borne la durée demandée de chaque opération, sans certifier une latence de nettoyage déterministe ou l’achèvement du travail applicatif.

Un champ `Authorization`, `Cookie` ou autre en-tête contenant des identifiants, même valide, n’est qu’une donnée protocolaire. Vix ne vérifie pas sa valeur, ne crée pas d’identité de session et n’accorde aucune permission. L’application doit authentifier et autoriser selon sa propre politique et éviter de divulguer des secrets dans les journaux. De même, une cible de requête syntaxiquement valide n’est ni un chemin de fichier sûr ni une opération permise. Validez séparément sa signification applicative décodée et normalisée. Ne déduisez pas qu’une méthode HTTP est sûre pour une application donnée du seul fait que la spécification la classe comme sûre.

HTTP en clair n’assure ni la confidentialité, ni l’intégrité face à une intervention active, ni l’authentification du pair. HTTPS compose une configuration client TLS vérifiée et protège les octets après la négociation, sous réserve du [modèle de sécurité TLS](/docs/domains/tls/#security-model). TLS ne rend pas les corps de requête fiables et n’empêche pas l’épuisement des ressources. Le champ HTTP `Host` et l’identité attendue du pair TLS sont distincts ; une valeur `Host` correcte ne prouve pas que le certificat distant appartient au pair visé.

Le comportement de rejet documenté n’établit pas une immunité contre toutes les défaillances des analyseurs ou des intermédiaires. Maintenez Vix et ses dépendances à jour, appliquez des limites applicatives et traitez les échecs comme terminaux lorsque le contrat de session l’impose. Les appelants publics doivent toujours respecter les limites relatives aux échecs et aux ressources documentées ici.

### Code source {#protocol-security--source-code}

- [Analyseur et sérialiseur HTTP/1](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp) : validation des octets sur le réseau et délimitation.
- [API HTTP ponctuelle](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp) : copies bornées et fin de session.
- [Implémentation des sessions persistantes](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp) : traitement séquentiel et nettoyage après échec.
- [Déclarations publiques HTTP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp) : limites et identités d’erreur.

### Documentation associée {#protocol-security--related-documentation}

- [Délimitation et limites](/docs/domains/http/#framing-and-limits)
- [HTTPS et sécurité](/docs/domains/http/#https-and-security)
- [Erreurs et dépannage](/docs/domains/http/#errors-and-troubleshooting)
- [Modèle de sécurité TLS](/docs/domains/tls/#security-model)
- [Référence API de HTTP](/docs/reference/http/)

### Spécifications et références externes {#protocol-security--specifications-and-external-references}

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/) : sémantique des méthodes et des champs.
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/) : délimitation des messages et règles de connexion.
