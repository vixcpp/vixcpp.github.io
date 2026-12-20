# Premiers pas avec TLS authentifié

Cet exemple exécute deux instances indépendantes d’un même programme C++ natif. Le récepteur associe un port de boucle locale attribué par le système d’exploitation et écrit ce port dans un petit fichier `ready` ; l’émetteur le lit, se connecte par IP et vérifie le certificat du récepteur par rapport à l’identité DNS `peer.example`. Une autorité de certification jetable est créée localement et constitue la seule ancre de confiance de l’émetteur. Aucun des pairs n’échange de données applicatives en clair avant la réussite de sa négociation explicite.

Les fichiers de certificat ci-dessous servent uniquement à apprendre localement. Créez de nouveaux éléments, gardez les clés privées hors du contrôle de version et supprimez-les après usage. Ces étapes ne modifient pas la confiance du système. La cible native demande le composant SDK `TLS` ; les bibliothèques TLS et Network proviennent du SDK Vix choisi.

```text
tls-peer/
├── .gitignore
├── vix.toml
├── src/
│   └── main.cpp
└── certs/
    ├── ca.cnf
    ├── server.cnf
    └── server.ext
```

**.gitignore**

```text
.vix/
ready
certs/*.key
certs/*.csr
certs/*.pem
certs/*.srl
```

**vix.toml**

```toml
format = 1

[project]
name = "tls-peer"

[[targets]]
name = "tls-peer"
kind = "executable"
sources = ["src/main.cpp"]

[targets.sdk]
private = ["TLS"]
```

**certs/ca.cnf**

```text
[req]
prompt = no
distinguished_name = dn
x509_extensions = ca

[dn]
CN = Vix TLS example CA

[ca]
basicConstraints = critical,CA:TRUE
keyUsage = critical,keyCertSign,cRLSign
subjectKeyIdentifier = hash
```

**certs/server.cnf**

```text
[req]
prompt = no
distinguished_name = dn

[dn]
CN = peer.example
```

**certs/server.ext**

```text
[server]
basicConstraints = critical,CA:FALSE
keyUsage = critical,digitalSignature,keyEncipherment
extendedKeyUsage = serverAuth
subjectAltName = DNS:peer.example
```

Créez l’autorité de certification et l’identité du serveur à courte durée de vie avec l’utilitaire de ligne de commande OpenSSL. Les fichiers de clés privées sont créés localement et volontairement absents de cette documentation. `openssl verify` vérifie la chaîne créée avant son utilisation par Vix ; le client Vix effectue encore sa propre vérification pendant la négociation. L’utilitaire système `openssl` employé pour la création n’est pas nécessairement le même binaire que les bibliothèques OpenSSL 3.5.9 liées au composant TLS de Vix.

```bash
openssl req -x509 -newkey rsa:2048 -nodes \
    -keyout certs/ca.key -out certs/ca.pem -days 1 -sha256 \
    -config certs/ca.cnf
openssl req -newkey rsa:2048 -nodes \
    -keyout certs/server.key -out certs/server.csr -sha256 \
    -config certs/server.cnf
openssl x509 -req -in certs/server.csr \
    -CA certs/ca.pem -CAkey certs/ca.key -CAcreateserial \
    -out certs/server.pem -days 1 -sha256 \
    -extfile certs/server.ext -extensions server
openssl verify -CAfile certs/ca.pem certs/server.pem
```

**src/main.cpp**

```cpp
#include <array>
#include <cstddef>
#include <fstream>
#include <optional>
#include <span>
#include <string>
#include <thread>
#include <vix/Args.hpp>
#include <vix/Deadline.hpp>
#include <vix/Duration.hpp>
#include <vix/Print.hpp>
#include <vix/network/Provider.hpp>
#include <vix/tls/TlsChannel.hpp>

int main(int argc, char** argv)
{
    using namespace vix::network;
    using namespace vix::tls;

    auto arguments = vix::args(argc, argv);
    if (arguments.empty() || arguments.size() > 2 ||
        (arguments[0] != "receiver" && arguments[0] != "sender") ||
        (arguments[0] == "receiver" && arguments.size() != 1))
    {
        return 1;
    }
    const bool receiver = arguments[0] == "receiver";
    auto address = Address::parse("127.0.0.1");
    if (!address)
    {
        return 2;
    }
    unsigned port = 0;
    if (!receiver)
    {
        std::ifstream ready("ready");
        if (!(ready >> port) || port == 0 || port > 65535)
        {
            return 3;
        }
    }
    auto endpoint = Endpoint::create(address.take(), port);
    if (!endpoint)
    {
        return 3;
    }
    auto created = Provider::create();
    if (!created)
    {
        return 4;
    }
    auto provider = created.take();
    std::optional<TcpListener> listener;
    if (receiver)
    {
        auto listening = provider.listen(endpoint.value());
        if (!listening)
        {
            return 5;
        }
        listener.emplace(listening.take());
        std::ofstream ready("ready");
        if (!ready)
        {
            return 6;
        }
        auto local = listener->local_endpoint();
        if (!local)
        {
            return 6;
        }
        ready << local.value().port() << '\n';
        ready.close();
    }
    auto transport = receiver
        ? run(provider, listener->accept())
        : run(provider, provider.connect(endpoint.value()));
    if (!transport || transport.value().status() != vix::CompletionStatus::Success)
    {
        return 7;
    }
    vix::Result<TlsChannel> configured = [&]() -> vix::Result<TlsChannel>
    {
        if (receiver)
        {
            TlsServerOptions settings;
            settings.certificate_chain_file = "certs/server.pem";
            settings.private_key_file = "certs/server.key";
            auto config = TlsServerConfig::create(settings);
            if (!config)
            {
                return config.error();
            }
            return TlsChannel::create_server(transport.take().take(), config.value());
        }
        TlsClientOptions settings;
        settings.expected_peer = {PeerIdentityKind::dns_name,
            arguments.size() == 2 ? std::string(arguments[1]) : "peer.example"};
        settings.ca_file = "certs/ca.pem";
        settings.use_system_trust = false;
        auto config = TlsClientConfig::create(settings);
        if (!config)
        {
            return config.error();
        }
        return TlsChannel::create_client(transport.take().take(), config.value());
    }();
    if (!configured)
    {
        return 8;
    }
    auto channel = configured.take();
    auto retire = [&](int status)
    {
        channel.close();
        if (listener && !listener->close())
        {
            return 16;
        }
        auto limit = vix::Deadline::after(vix::Duration::milliseconds(5000));
        while (!limit.reached())
        {
            auto stopped = provider.shutdown();
            if (stopped)
            {
                return status;
            }
            if (stopped.error().identity() != provider_in_use)
            {
                return 16;
            }
            std::this_thread::yield();
        }
        return 16;
    };
    OperationOptions options;
    options.deadline = vix::Deadline::after(vix::Duration::milliseconds(5000));
    auto secured = run(provider, channel.handshake(options));
    if (!secured || secured.value().status() != vix::CompletionStatus::Success)
    {
        if (!secured)
        {
            (void)vix::print("handshake outer:", secured.error().message());
        }
        else if (secured.value().status() == vix::CompletionStatus::Failure)
        {
            if (secured.value().error().identity() == peer_identity_mismatch)
            {
                (void)vix::print("handshake rejected: peer identity mismatch");
            }
            else if (secured.value().error().identity() == authentication_failed)
            {
                (void)vix::print("handshake rejected: authentication failed");
            }
            else
            {
                (void)vix::print("handshake rejected:", secured.value().error().message());
            }
        }
        return retire(9);
    }
    const std::string outgoing = receiver ? "ack" : "sample";
    std::array<std::byte, 64> buffer{};
    if (!receiver)
    {
        auto bytes = std::as_bytes(std::span(outgoing.data(), outgoing.size()));
        options.deadline = vix::Deadline::after(vix::Duration::milliseconds(5000));
        auto sent = run(provider, channel.send(bytes, options));
        if (!sent || sent.value().status() != vix::CompletionStatus::Success)
        {
            channel.close();
            return 10;
        }
    }
    options.deadline = vix::Deadline::after(vix::Duration::milliseconds(5000));
    auto received = run(provider, channel.receive(buffer, options));
    if (!received || received.value().status() != vix::CompletionStatus::Success)
    {
        return retire(11);
    }
    std::string text(reinterpret_cast<const char*>(buffer.data()), received.value().value());
    if (!vix::print(receiver ? "receiver received:" : "sender received:", text))
    {
        return retire(12);
    }
    if (receiver)
    {
        auto bytes = std::as_bytes(std::span(outgoing.data(), outgoing.size()));
        options.deadline = vix::Deadline::after(vix::Duration::milliseconds(5000));
        auto sent = run(provider, channel.send(bytes, options));
        if (!sent || sent.value().status() != vix::CompletionStatus::Success)
        {
            channel.close();
            return 13;
        }
    }
    options.deadline = vix::Deadline::after(vix::Duration::milliseconds(5000));
    auto finished = run(provider, channel.shutdown(options));
    if (!finished || finished.value().status() != vix::CompletionStatus::Success)
    {
        return retire(14);
    }
    return retire(0);
}
```

Compilez une fois. Dans un terminal, lancez le récepteur et attendez l’apparition de `ready` à la racine du projet. Dans un second terminal, lancez l’émetteur. Le récepteur écrit le port choisi dans `ready` ; aucun port fixe n’est à réserver. Le programme définit une nouvelle échéance de cinq secondes pour chaque opération TLS et traite les résultats en échec avant d’accéder aux valeurs des achèvements.

```console
$ openssl verify -CAfile certs/ca.pem certs/server.pem
certs/server.pem: OK
$ vix build --quiet
```

Terminal du récepteur :

```console
$ vix run tls-peer --quiet --diagnostics=off -- receiver
receiver received: sample
```

Terminal de l’émetteur, lancé après l’apparition du fichier `ready` :

```console
$ vix run tls-peer --quiet --diagnostics=off -- sender
sender received: ack
```

Les deux exécutions testées se sont terminées avec un code zéro sous Linux x86-64. La négociation du récepteur prouve la possession de la clé privée correspondant à son certificat configuré ; l’émetteur vérifie en outre la chaîne de l’autorité et le nom DNS attendu. Cet exemple n’authentifie pas l’émetteur auprès du récepteur. Les chaînes `sample` et `ack` sont des octets applicatifs, pas des enregistrements TLS ni une API générale de délimitation des messages.

Pour provoquer un échec d’identité, lancez un nouveau récepteur et transmettez un autre nom attendu à l’émetteur. Celui-ci refuse la négociation ; aucun message applicatif n’est affiché. Un pair en échec doit être libéré et une nouvelle connexion authentifiée établie avant tout réessai. Ne changez pas l’identité attendue simplement pour la faire correspondre à un certificat inattendu.

```console
$ vix run tls-peer --quiet --diagnostics=off -- sender wrong.example
handshake rejected: peer identity mismatch
program exited with status 9
```

Le récepteur est démarré séparément, comme ci-dessus, pour ce test d’échec ; la classification exacte de son échec peut dépendre de l’alerte ou de l’événement de transport observé. Supprimez le fichier `ready` et les certificats et clés jetables à la fin. La boucle bornée de nettoyage du fournisseur dans l’exemple traite un résultat transitoire `provider_in_use` après un arrêt réussi du canal ; elle ne promet pas que tous les pairs distants s’arrêtent en cinq secondes.

## Code source

- [Déclarations de configuration TLS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsConfig.hpp): options d’identité, de confiance et d’identification.
- [Déclarations du canal TLS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsChannel.hpp): négociation et opérations sur les flux sécurisés.
- [Implémentation de la configuration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/TlsConfig.cpp): politique et chargement des certificats.
- [Implémentation du canal](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/PrivateChannel.cpp): cycle de vie et nettoyage.

## Documentation associée

- [Présentation de TLS](/docs/domains/tls/)
- [Configuration et confiance TLS](/docs/domains/tls/configuration-and-trust/)
- [Certificats et identité TLS](/docs/domains/tls/certificates-and-identity/)
- [Référence API de TLS](/docs/reference/tls/)
- [Domaine Network](/docs/domains/network/)

## Spécifications et références externes

- [Identité du service dans TLS, RFC 9525](https://www.rfc-editor.org/info/rfc9525/): principes des identités de référence.
- [Documentation OpenSSL 3.5 sur la vérification](https://docs.openssl.org/3.5/man3/SSL_set1_host/): vérifications d’identité du fournisseur.
