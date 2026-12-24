## Un échange HTTP authentifié {#https-getting-started}

Cet exemple utilise le même modèle de requête et de réponse HTTP/1.1 que l’exemple TCP en clair. L’expéditeur se connecte à une adresse IP de bouclage, mais attend l’identité DNS `peer.example` dans le certificat. Un certificat d’autorité de certification jetable est son unique ancre de confiance. `https_exchange()` termine la connexion TCP et la négociation TLS vérifiée avant de transmettre la requête HTTP. Le destinataire utilise son certificat et sa clé privée pour accepter une session HTTPS. Il n’authentifie pas l’expéditeur en tant que client.

Générez de nouveaux identifiants de test de courte durée. Conservez les clés privées hors du contrôle de version et supprimez-les après utilisation. Cet exemple ne modifie pas la confiance système et ne désactive pas la vérification.

```text
https-peer/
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
name = "https-peer"

[[targets]]
name = "https-peer"
kind = "executable"
sources = ["src/main.cpp"]

[targets.sdk]
private = ["HTTPS"]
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

La cible native sélectionne `HTTPS`, qui compose HTTP, TLS et Network à partir du SDK installé. L’utilitaire OpenSSL en ligne de commande ci-dessous génère des éléments jetables ; le composant TLS de Vix lui-même requiert son fournisseur OpenSSL de version correspondante à la compilation et à l’exécution. Seule cette configuration client fait confiance à l’autorité de certification générée localement.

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

```console
$ openssl verify -CAfile certs/ca.pem certs/server.pem
certs/server.pem: OK
```

**src/main.cpp**

```cpp
#include <cstddef>
#include <fstream>
#include <optional>
#include <string>
#include <thread>
#include <vix/Args.hpp>
#include <vix/Deadline.hpp>
#include <vix/Duration.hpp>
#include <vix/Print.hpp>
#include <vix/http/Https.hpp>
#include <vix/network/Provider.hpp>

int main(int argc, char** argv)
{
    using namespace vix::network;
    using namespace vix::http;

    auto arguments = vix::args(argc, argv);
    if (arguments.size() != 1 ||
        (arguments[0] != "receiver" && arguments[0] != "sender"))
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
    if (arguments[0] == "sender")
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
        auto opened = provider.listen(endpoint.value());
        if (!opened)
        {
            return 5;
        }
        listener.emplace(opened.take());
        auto local = listener->local_endpoint();
        if (!local)
        {
            return 6;
        }
        std::ofstream ready("ready");
        ready << local.value().port() << '\n';
        ready.close();
    }
    const auto retire = [&](int status)
    {
        if (listener && !listener->close())
        {
            return 14;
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
                return 14;
            }
            std::this_thread::yield();
        }
        return 14;
    };
    if (receiver)
    {
        vix::tls::TlsServerOptions settings;
        settings.certificate_chain_file = "certs/server.pem";
        settings.private_key_file = "certs/server.key";
        auto config = vix::tls::TlsServerConfig::create(settings);
        if (!config)
        {
            return retire(7);
        }
        auto prepared = https_accept(provider, *listener, config.value());
        if (!prepared)
        {
            return retire(7);
        }
        auto accepted = run(provider, prepared.take());
        if (!accepted || accepted.value().status() != vix::CompletionStatus::Success)
        {
            return retire(8);
        }
        auto session = accepted.take().take();
        auto reading = session.receive_request();
        if (!reading)
        {
            session.close();
            return retire(9);
        }
        auto received = run(provider, reading.take());
        if (!received || received.value().status() != vix::CompletionStatus::Success)
        {
            session.close();
            return retire(10);
        }
        auto request = received.take().take();
        if (!vix::print("receiver target:", request.target))
        {
            session.close();
            return retire(11);
        }
        Response response;
        response.body = {std::byte{'O'}, std::byte{'K'}};
        auto writing = session.send_response(response);
        if (!writing)
        {
            session.close();
            return retire(12);
        }
        auto sent = run(provider, writing.take());
        if (!sent || sent.value().status() != vix::CompletionStatus::Success)
        {
            session.close();
            return retire(13);
        }
        session.close();
        return retire(0);
    }
    Request request;
    request.target = "/sample";
    request.headers.push_back({"Host", "peer.example"});
    vix::tls::TlsClientOptions settings;
    settings.expected_peer = {vix::tls::PeerIdentityKind::dns_name, "peer.example"};
    settings.ca_file = "certs/ca.pem";
    settings.use_system_trust = false;
    auto config = vix::tls::TlsClientConfig::create(settings);
    if (!config)
    {
        return retire(7);
    }
    auto prepared = https_exchange(provider, endpoint.value(), request, config.value());
    if (!prepared)
    {
        return retire(7);
    }
    auto observed = run(provider, prepared.take());
    if (!observed || observed.value().status() != vix::CompletionStatus::Success)
    {
        return retire(8);
    }
    auto response = observed.take().take();
    std::string body;
    for (std::byte byte : response.body)
    {
        body.push_back(static_cast<char>(std::to_integer<unsigned char>(byte)));
    }
    if (!vix::print("sender status:", response.status_code, "body:", body))
    {
        return retire(9);
    }
    return retire(0);
}
```

Construisez le programme une fois, lancez le destinataire, puis lancez l’expéditeur lorsque le fichier `ready` local au projet apparaît. Les deux programmes testés se sont terminés avec le code zéro sous Linux x86-64. Le destinataire utilise un port de bouclage attribué par le système d’exploitation ; aucun port fixe n’est donc nécessaire. Le nom DNS du certificat et la destination TCP sont volontairement distincts.

```console
$ vix build --quiet
```

Terminal du destinataire :

```console
$ vix run https-peer --quiet --diagnostics=off -- receiver
receiver target: /sample
```

Terminal de l’expéditeur :

```console
$ vix run https-peer --quiet --diagnostics=off -- sender
sender status: 200 body: OK
```

L’opération achevée de l’expéditeur comprend la vérification de la chaîne du serveur et du nom attendu selon sa configuration TLS ; le statut HTTP affiché est une valeur protocolaire. Le champ HTTP `Host` ne constitue pas le contrôle de l’identité du certificat. Si la vérification de la confiance ou du nom échoue, n’effectuez aucune nouvelle tentative en clair et n’affaiblissez pas la vérification. Une opération échouée peut laisser le pair distant avec un travail protocolaire partiel ; examinez son résultat réel et mettez fin à la session. Supprimez le fichier `ready` ainsi que les certificats et clés privées générés une fois terminé.

### Code source {#https-getting-started--source-code}

- [Déclarations publiques HTTPS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp): API des échanges et sessions authentifiés.
- [Implémentation HTTPS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): composition TLS et cycle de vie.
- [Configuration TLS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/TlsConfig.cpp): confiance et identité attendue.

### Documentation associée {#https-getting-started--related-documentation}

- [Présentation de HTTP](/docs/domains/http/)
- [HTTPS et sécurité](/docs/domains/http/#https-and-security)
- [Configuration et confiance TLS](/docs/domains/tls/#configuration-and-trust)
- [Identité du pair TLS](/docs/domains/tls/#certificates-and-identity)
- [API HTTPS reference](/docs/reference/http/functions/https_exchange/)

### Spécifications et références externes {#https-getting-started--specifications-and-external-references}

- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/): délimitation des messages.
- [Identité du service dans TLS, RFC 9525](https://www.rfc-editor.org/info/rfc9525/): principes relatifs aux identités de référence.
