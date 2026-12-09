"""Optional real Vault Transit lab. Operates only on explicitly configured authorized servers."""
import argparse, base64, getpass, json, os, re, sqlite3, sys
from pathlib import Path
from urllib.request import Request, urlopen, build_opener, HTTPRedirectHandler
from urllib.parse import urlsplit
from urllib.error import HTTPError, URLError
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.exceptions import InvalidTag

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None

def b64(data): return base64.b64encode(data).decode('ascii')
def unb64(data): return base64.b64decode(data, validate=True)

class Vault:
    def __init__(self, addr, token, key):
        u=urlsplit(addr)
        if u.scheme not in ('http','https') or not u.hostname or u.username or u.password or u.path not in ('','/') or u.query or u.fragment:
            raise ValueError('Use a plain Vault origin, e.g. https://vault.example.org:8200.')
        if u.scheme=='http' and u.hostname not in ('127.0.0.1','localhost','::1'):
            raise ValueError('HTTP is allowed only on loopback. Use HTTPS for remote Vault.')
        if not re.fullmatch(r'[A-Za-z0-9_-]{1,100}', key): raise ValueError('Invalid key name.')
        if not token: raise ValueError('A Vault token is required.')
        self.addr, self.token, self.key=addr.rstrip('/'),token,key
        self.opener=build_opener(NoRedirect())
    def call(self,path,body=None):
        req=Request(self.addr+'/v1/'+path,data=json.dumps(body or {}).encode(),method='POST',headers={'X-Vault-Token':self.token,'Content-Type':'application/json'})
        try:
            with self.opener.open(req,timeout=10) as response:
                raw=response.read(1024*1024+1)
                if len(raw)>1024*1024: raise RuntimeError('Vault response too large.')
                return json.loads(raw) if raw else {}
        except HTTPError as e: raise RuntimeError(f'Vault returned HTTP {e.code}. Check the server and policy.') from None
        except URLError: raise RuntimeError('Vault connection failed. Check address and TLS.') from None
    def new_dek(self):
        d=self.call('transit/datakey/plaintext/'+self.key,{'bits':256})['data']
        dek=unb64(d['plaintext']); wrapped=d['ciphertext']
        if len(dek)!=32 or not isinstance(wrapped,str) or not wrapped.startswith('vault:v'): raise ValueError('Unexpected data key response.')
        return dek,wrapped
    def unwrap(self,wrapped):
        dek=unb64(self.call('transit/decrypt/'+self.key,{'ciphertext':wrapped})['data']['plaintext'])
        if len(dek)!=32: raise ValueError('Unexpected DEK length.')
        return dek
    def rotate(self): self.call('transit/keys/'+self.key+'/rotate')

def encrypt(vault, message):
    dek,wrapped=vault.new_dek(); nonce=os.urandom(12)
    return b64(nonce+AESGCM(dek).encrypt(nonce,message,None)),wrapped

def decrypt(vault, blob, wrapped):
    raw=unb64(blob)
    if len(raw)<28: raise ValueError('Invalid encrypted record.')
    return AESGCM(vault.unwrap(wrapped)).decrypt(raw[:12],raw[12:],None)

def main():
    p=argparse.ArgumentParser(description='Artigano Vault Lab | authorized real Transit API companion')
    p.add_argument('--addr',default=os.getenv('VAULT_ADDR','http://127.0.0.1:8200'))
    p.add_argument('--key',default='student-key')
    p.add_argument('--db',type=Path,default=Path.home()/'.artigano-vault-lab'/'records.db')
    sub=p.add_subparsers(dest='cmd',required=True)
    sub.add_parser('encrypt'); sub.add_parser('list'); sub.add_parser('rotate').add_argument('--yes',action='store_true')
    for name in ('decrypt','delete','tamper-test'):
        sub.add_parser(name).add_argument('id',type=int)
    a=p.parse_args()
    a.db.parent.mkdir(parents=True,exist_ok=True)
    try:
        with sqlite3.connect(a.db) as c:
            c.execute('CREATE TABLE IF NOT EXISTS records (id INTEGER PRIMARY KEY AUTOINCREMENT, origin TEXT NOT NULL, key_name TEXT NOT NULL, blob TEXT NOT NULL, wrapped TEXT NOT NULL, created TEXT DEFAULT CURRENT_TIMESTAMP)')
            if a.cmd=='list':
                for i,k,w,t in c.execute('SELECT id,key_name,wrapped,created FROM records ORDER BY id'): print(i,k,w.split(':')[1],t)
                return
            if a.cmd=='delete':
                if input(f'Delete local record {a.id}? [y/N] ').lower()=='y': c.execute('DELETE FROM records WHERE id=?',(a.id,));print('Done.')
                return
            v=Vault(a.addr,os.getenv('VAULT_TOKEN') or getpass.getpass('Vault token: '),a.key)
            if a.cmd=='rotate':
                if not a.yes and input(f'Rotate {a.key} on {v.addr}? [y/N] ').lower()!='y': return
                v.rotate();print('Rotation requested successfully. Old ciphertext remains readable if old versions are retained.');return
            if a.cmd=='encrypt':
                pt=getpass.getpass('Sample message (hidden): ').encode()
                if not pt or len(pt)>65536: raise ValueError('Enter 1–65536 bytes.')
                blob,wrapped=encrypt(v,pt)
                row=c.execute('INSERT INTO records(origin,key_name,blob,wrapped) VALUES(?,?,?,?)',(v.addr,v.key,blob,wrapped))
                print(f'Stored encrypted sample #{row.lastrowid}. No plaintext stored in SQLite.');return
            row=c.execute('SELECT origin,key_name,blob,wrapped FROM records WHERE id=?',(a.id,)).fetchone()
            if not row: raise ValueError('Record not found.')
            origin,key,blob,wrapped=row
            if (origin,key)!=(v.addr,v.key): raise ValueError('Record belongs to another Vault origin/key.')
            if a.cmd=='decrypt': print(decrypt(v,blob,wrapped).decode('utf-8'))
            else:
                raw=bytearray(unb64(blob));raw[-1]^=1
                try: decrypt(v,b64(raw),wrapped)
                except InvalidTag: print('PASS: modified copy rejected; original unchanged.')
                else: raise RuntimeError('FAIL: tampered data unexpectedly decrypted.')
    except (ValueError,RuntimeError,InvalidTag,KeyError,sqlite3.Error) as e:
        sys.exit('Error: '+(str(e) or 'Authentication failed.'))

if __name__=='__main__': main()
