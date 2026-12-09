import unittest, os
from unittest.mock import patch
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.exceptions import InvalidTag
from vault_client import Vault, encrypt, decrypt, b64, unb64
class VaultTests(unittest.TestCase):
    def test_policy(self):
        for addr in ('http://remote.example:8200','ftp://localhost','https://user:pass@example.com','https://example.com/path'):
            with self.assertRaises(ValueError): Vault(addr,'token','student-key')
        with self.assertRaises(ValueError): Vault('http://localhost:8200','token','../bad')
    def test_transit_roundtrip(self):
        v=Vault('http://127.0.0.1:8200','demo','student-key');dek=os.urandom(32)
        with patch.object(v,'call',side_effect=[{'data':{'plaintext':b64(dek),'ciphertext':'vault:v1:wrapped'}},{'data':{'plaintext':b64(dek)}},{'data':{'plaintext':b64(dek)}}]) as call:
            blob,wrapped=encrypt(v,b'Hello');self.assertEqual(decrypt(v,blob,wrapped),b'Hello');bad=bytearray(unb64(blob));bad[-1]^=1
            with self.assertRaises(InvalidTag): decrypt(v,b64(bad),wrapped)
            self.assertEqual(call.call_args_list[0].args,('transit/datakey/plaintext/student-key',{'bits':256}))
            self.assertEqual(call.call_args_list[1].args,('transit/decrypt/student-key',{'ciphertext':wrapped}))
    def test_rotate_endpoint(self):
        v=Vault('https://example.com','demo','student-key')
        with patch.object(v,'call') as call:
            v.rotate();call.assert_called_once_with('transit/keys/student-key/rotate')
if __name__=='__main__': unittest.main()
