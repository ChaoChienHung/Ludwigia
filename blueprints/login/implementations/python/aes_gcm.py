"""Pass as `cipher=aes_gcm`: AES-256-GCM. Needs `pip install cryptography`."""
import secrets

from cryptography.hazmat.primitives.ciphers.aead import AESGCM


def seal(key, data, context):
    nonce = secrets.token_bytes(12)
    return nonce + AESGCM(key).encrypt(nonce, data, context)


def open(key, sealed, context):
    return AESGCM(key).decrypt(sealed[:12], sealed[12:], context)
