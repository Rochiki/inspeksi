"""Menyandikan data dengan kata kunci portal (AES-GCM, PBKDF2). Kata kunci diambil dari variabel lingkungan KUNCI_PORTAL, jangan ditulis di repo."""
import base64, json, os, re, sys
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes
def sandi(data):
    k = re.sub(r'\s+', '', os.environ.get('KUNCI_PORTAL', '')).lower()
    if not k: sys.exit('Isi dulu KUNCI_PORTAL dengan kata kunci portal, contoh: KUNCI_PORTAL=... python3 6s/ambil-data.py file.xlsx')
    s, iv = os.urandom(16), os.urandom(12)
    kunci = PBKDF2HMAC(hashes.SHA256(), 32, s, 300000).derive(k.encode())
    return base64.b64encode(s + iv + AESGCM(kunci).encrypt(iv, json.dumps(data, ensure_ascii=False, separators=(',', ':')).encode(), None)).decode()
if __name__ == '__main__':   # ganti kata kunci: perbarui contoh sandi di kunci.js
    p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'kunci.js'); t = open(p, encoding='utf-8').read()
    open(p, 'w', encoding='utf-8').write(re.sub(r"UJI = '[^']*'", "UJI = '" + sandi({'ok': 1}) + "'", t)); print('kunci.js diperbarui')
