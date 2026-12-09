# Optional real Vault Transit lab

Only use a Vault server that you own or are authorized to administer. Install HashiCorp Vault separately from its official distribution. The following example uses a disposable local dev server; **never use dev mode in production**.

In one terminal run `vault server -dev`. In another configure `VAULT_ADDR` to `http://127.0.0.1:8200` and authenticate with the temporary dev root token (do not commit it). Enable the Transit engine and create a key:

```sh
vault secrets enable transit
vault write -f transit/keys/student-key type=aes256-gcm96
```

Create `app-policy.hcl`:

```hcl
path "transit/datakey/plaintext/student-key" { capabilities = ["update"] }
path "transit/decrypt/student-key" { capabilities = ["update"] }
```

Use `vault policy write artigano-app app-policy.hcl` then `vault token create -policy=artigano-app -ttl=1h`. Keep the returned token private. Use a separate rotation policy and token for `transit/keys/student-key/rotate` with `update` capability. Avoid using the root token for application operations.

```sh
python -m pip install -r requirements.txt
python vault_client.py encrypt
python vault_client.py list
python vault_client.py decrypt 1
python vault_client.py tamper-test 1
python vault_client.py rotate
python vault_client.py decrypt 1
python vault_client.py delete 1
```

The client prompts for a token and a sample message without echoing them. For rotation use the authorized rotation token. The database stores ciphertext, wrapped DEK, server origin, key name and timestamp only. It is separate from the simulated browser records. `tamper-test` alters a temporary copy and never writes it back. Older records can be decrypted after rotation only if their wrapping key versions remain available. Use HTTPS for remote Vault; the client rejects remote HTTP and redirects. Live integration was not tested in the authoring environment. Official documentation: https://developer.hashicorp.com/vault/docs/secrets/transit
