## Flux et délimitation {#streams-and-framing}

TCP présente un flux d’octets ordonné dans chaque direction. Il n’expose pas de messages applicatifs. Un `send()` de cinq octets peut être observé par plusieurs réceptions ; une seule réception peut contenir les octets de plusieurs envois. Les applications qui ont besoin d’enregistrements doivent définir leur délimitation, par exemple une largeur fixe, un préfixe de longueur ou un séparateur, puis analyser les données progressivement. Validez les longueurs avant d’allouer du stockage et imposez une taille maximale définie par l’application. Vix Network ne fournit aucune couche automatique de délimitation ou d’encodage du texte.

[`receive(span<byte>)`](/docs/reference/network/types/tcpconnection/#receive) emprunte un stockage modifiable jusqu’à l’achèvement terminal de son opération. Un résultat réussi est le nombre réel d’octets, qui peut être inférieur à la taille de la vue. Avec une vue non vide, zéro signifie que le pair a terminé son envoi après consommation des octets en file. Avec une vue vide, zéro signifie qu’aucune donnée n’a été demandée et n’indique rien sur le pair. Une absence temporaire de données maintient la réception active en attente ; ce n’est pas une fin de flux. Le tampon d’octets doit rester alloué et ne doit pas être modifié simultanément pendant une réception active.

[`send(span<const byte>)`](/docs/reference/network/types/tcpconnection/#send) emprunte des octets immuables jusqu’à l’achèvement terminal. Contrairement à une seule écriture native dans un socket, il continue jusqu’à l’acceptation locale de la vue entière ou jusqu’à une autre issue terminale. Une réussite ne prouve ni la réception distante, ni le traitement applicatif, ni la persistance. Un échec, une annulation ou une expiration peut survenir après l’acceptation d’un préfixe, mais l’API n’expose pas le nombre final d’octets acceptés dans ces cas. Une répétition aveugle peut dupliquer des octets chez le pair. Un protocole qui exige des effets exactement une fois doit définir ses propres identifiants et règles de reprise.

```text
application:  [length][payload A][length][payload B]
TCP stream:   0..N bytes in each receive; boundaries can fall anywhere
parser:       retain incomplete prefix and payload until one full record exists
```

Un producteur peut remplir les tampons d’envoi finis du système d’exploitation plus vite que le pair ne les vide. L’envoi reste alors en attente ; l’API actuelle n’expose ni limite de capacité de connexion destinée à l’application ni taille de file de sortie. Bornez le nombre et la taille des messages applicatifs en attente. Une échéance ou une annulation arrête l’état de l’opération sans annuler les octets déjà acceptés par le socket.

Pour un enregistrement fixe de quatre octets, l’appelant doit utiliser chaque nombre retourné pour avancer dans la vue modifiable. Ce fragment suppose une `connection` établie sur `provider`. Il s’arrête à la fin du flux si l’enregistrement est incomplet et laisse la gestion des erreurs à la fonction englobante :

```cpp
std::array<std::byte, 4> record{};
std::size_t filled = 0;

while (filled < record.size())
{
    auto observed = vix::network::run(
        provider, connection.receive(std::span<std::byte>{record}.subspan(filled)));
    if (!observed || observed.value().status() != vix::CompletionStatus::Success)
    {
        return;
    }

    const std::size_t count = observed.value().value();
    if (count == 0)
    {
        // EOF occurred before a complete record arrived.
        return;
    }
    filled += count;
}
```

Le tampon de l’enregistrement reste valide pendant chaque appel à `run()`, y compris lorsqu’une réception est en attente. Cette boucle consomme un enregistrement ; si le pair a envoyé d’autres octets, ils restent dans le flux TCP pour de futures réceptions. Un protocole réel doit aussi préciser le traitement d’un dernier enregistrement tronqué et limiter la taille de toute charge utile variable.

### Choisir une règle de délimitation {#streams-and-framing--choose-a-framing-rule}

| Règle | Déterminer qu’un enregistrement est complet | Limite importante |
| --- | --- | --- |
| Taille fixe | Accumuler exactement le nombre d’octets convenu. | EOF avant ce nombre indique un enregistrement tronqué. |
| Délimiteur | Conserver les octets jusqu’au délimiteur ; traiter les octets suivants comme le début de l’enregistrement suivant. | Définir l’échappement si la charge peut contenir le délimiteur et borner la longueur accumulée. |
| Préfixe de longueur | Lire tout le préfixe, décoder l’entier selon un ordre d’octets convenu, vérifier une taille maximale, puis lire cette quantité d’octets. | Rejeter les longueurs impossibles ou excessives avant allocation et conserver les octets du message suivant. |
| Jusqu’à EOF | Lire par fragments jusqu’à ce qu’une réception avec un tampon non vide retourne zéro. | Approprié seulement si la fermeture du flux marque la fin du transfert ; ce sens d’envoi ne permet plus de nouvelles requêtes. |

Il s’agit de protocoles applicatifs construits à partir de [`receive()`](/docs/reference/network/types/tcpconnection/#receive), et non d’API Network supplémentaires. L’analyseur conserve son état incomplet entre les appels : une lecture peut contenir la moitié d’un préfixe, plusieurs enregistrements ou tout autre découpage. Pour un préfixe binaire, définissez explicitement la largeur, le signe et l’ordre réseau des octets. Considérez le préfixe comme une entrée non fiable. Une taille maximale borne la charge retenue ; la capacité d’un tampon ne borne pas le nombre de fragments accumulés.

### Deux sens, des politiques distinctes {#streams-and-framing--two-directions-separate-policies}

Une [`TcpConnection`](/docs/reference/network/types/tcpconnection/) peut avoir un envoi et une réception actifs en même temps. Chaque sens transporte un flux ordonné indépendant. Le caractère bidirectionnel n’autorise ni deux envois ni deux réceptions simultanés sur la même connexion. Si un protocole requête-réponse attend une réponse complète avant d’envoyer d’autres données, vérifiez que le pair peut progresser ainsi. Sinon, les deux participants peuvent attendre des données ou que l’autre vide un tampon de socket plein.

[`shutdown_write()`](/docs/reference/network/types/tcpconnection/#shutdown-write) peut signaler que le programme local n’enverra plus d’octets tout en conservant la réception. C’est utile pour un protocole délimité par EOF, mais sa réussite ne prouve pas que le pair a lu, décodé ou accepté les octets. [Arrêt et nettoyage](/docs/domains/network/#shutdown-and-cleanup) explique la séquence de libération.
