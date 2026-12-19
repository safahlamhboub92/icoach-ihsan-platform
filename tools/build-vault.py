#!/usr/bin/env python3
"""
Zero-dependency vault builder for i Coach | Ihsan Coach.
Uses Python 3.11 standard library (PBKDF2-HMAC-SHA256 + pure-Python AES-256-GCM)
to encrypt private-src/data/*.json into data/vault.enc.js compatible with browser
Web Crypto API (SubtleCrypto).
"""

import argparse
import base64
import hashlib
import json
import os
import secrets
import sys
from pathlib import Path

# ---------------------------------------------------------------------------
# Pure-Python AES-256 & GCM (NIST FIPS 197 + SP 800-38D)
# ---------------------------------------------------------------------------

SBOX = (
    0x63, 0x7C, 0x77, 0x7B, 0xF2, 0x6B, 0x6F, 0xC5, 0x30, 0x01, 0x67, 0x2B, 0xFE, 0xD7, 0xAB, 0x76,
    0xCA, 0x82, 0xC9, 0x7D, 0xFA, 0x59, 0x47, 0xF0, 0xAD, 0xD4, 0xA2, 0xAF, 0x9C, 0xA4, 0x72, 0xC0,
    0xB7, 0xFD, 0x93, 0x26, 0x36, 0x3F, 0xF7, 0xCC, 0x34, 0xA5, 0xE5, 0xF1, 0x71, 0xD8, 0x31, 0x15,
    0x04, 0xC7, 0x23, 0xC3, 0x18, 0x96, 0x05, 0x9A, 0x07, 0x12, 0x80, 0xE2, 0xEB, 0x27, 0xB2, 0x75,
    0x09, 0x83, 0x2C, 0x1A, 0x1B, 0x6E, 0x5A, 0xA0, 0x52, 0x3B, 0xD6, 0xB3, 0x29, 0xE3, 0x2F, 0x84,
    0x53, 0xD1, 0x00, 0xED, 0x20, 0xFC, 0xB1, 0x5B, 0x6A, 0xCB, 0xBE, 0x39, 0x4A, 0x4C, 0x58, 0xCF,
    0xD0, 0xEF, 0xAA, 0xFB, 0x43, 0x4D, 0x33, 0x85, 0x45, 0xF9, 0x02, 0x7F, 0x50, 0x3C, 0x9F, 0xA8,
    0x51, 0xA3, 0x40, 0x8F, 0x92, 0x9D, 0x38, 0xF5, 0xBC, 0xB6, 0xDA, 0x21, 0x10, 0xFF, 0xF3, 0xD2,
    0xCD, 0x0C, 0x13, 0xEC, 0x5F, 0x97, 0x44, 0x17, 0xC4, 0xA7, 0x7E, 0x3D, 0x64, 0x5D, 0x19, 0x73,
    0x60, 0x81, 0x4F, 0xDC, 0x22, 0x2A, 0x90, 0x88, 0x46, 0xEE, 0xB8, 0x14, 0xDE, 0x5E, 0x0B, 0xDB,
    0xE0, 0x32, 0x3A, 0x0A, 0x49, 0x06, 0x24, 0x5C, 0xC2, 0xD3, 0xAC, 0x62, 0x91, 0x95, 0xE4, 0x79,
    0xE7, 0xC8, 0x37, 0x6D, 0x8D, 0xD5, 0x4E, 0xA9, 0x6C, 0x56, 0xF4, 0xEA, 0x65, 0x7A, 0xAE, 0x08,
    0xBA, 0x78, 0x25, 0x2E, 0x1C, 0xA6, 0xB4, 0xC6, 0xE8, 0xDD, 0x74, 0x1F, 0x4B, 0xBD, 0x8B, 0x8A,
    0x70, 0x3E, 0xB5, 0x66, 0x48, 0x03, 0xF6, 0x0E, 0x61, 0x35, 0x57, 0xB9, 0x86, 0xC1, 0x1D, 0x9E,
    0xE1, 0xF8, 0x98, 0x11, 0x69, 0xD9, 0x8E, 0x94, 0x9B, 0x1E, 0x87, 0xE9, 0xCE, 0x55, 0x28, 0xDF,
    0x8C, 0xA1, 0x89, 0x0D, 0xBF, 0xE6, 0x42, 0x68, 0x41, 0x99, 0x2D, 0x0F, 0xB0, 0x54, 0xBB, 0x16,
)

RCON = (0x01, 0x02, 0x04, 0x08, 0x10, 0x20, 0x40)
MUL2 = tuple(((x << 1) ^ 0x1B) & 0xFF if (x & 0x80) else (x << 1) for x in range(256))
MUL3 = tuple(MUL2[x] ^ x for x in range(256))
R_POLY = 0xE1000000000000000000000000000000


def aes256_key_expansion(key: bytes) -> list[list[int]]:
    if len(key) != 32:
        raise ValueError("AES-256 requires a 32-byte key")
    w = list(key)
    for i in range(8, 60):
        idx = (i - 1) * 4
        t0, t1, t2, t3 = w[idx], w[idx + 1], w[idx + 2], w[idx + 3]
        if i % 8 == 0:
            t0, t1, t2, t3 = SBOX[t1] ^ RCON[(i // 8) - 1], SBOX[t2], SBOX[t3], SBOX[t0]
        elif i % 8 == 4:
            t0, t1, t2, t3 = SBOX[t0], SBOX[t1], SBOX[t2], SBOX[t3]
        prev = (i - 8) * 4
        w.extend((w[prev] ^ t0, w[prev + 1] ^ t1, w[prev + 2] ^ t2, w[prev + 3] ^ t3))
    return [w[r * 16:(r + 1) * 16] for r in range(15)]


def aes256_encrypt_block(block: bytes, rkeys: list[list[int]]) -> bytes:
    rk0 = rkeys[0]
    s0 = block[0] ^ rk0[0]
    s1 = block[1] ^ rk0[1]
    s2 = block[2] ^ rk0[2]
    s3 = block[3] ^ rk0[3]
    s4 = block[4] ^ rk0[4]
    s5 = block[5] ^ rk0[5]
    s6 = block[6] ^ rk0[6]
    s7 = block[7] ^ rk0[7]
    s8 = block[8] ^ rk0[8]
    s9 = block[9] ^ rk0[9]
    s10 = block[10] ^ rk0[10]
    s11 = block[11] ^ rk0[11]
    s12 = block[12] ^ rk0[12]
    s13 = block[13] ^ rk0[13]
    s14 = block[14] ^ rk0[14]
    s15 = block[15] ^ rk0[15]

    sb = SBOX
    m2 = MUL2
    m3 = MUL3

    for r in range(1, 14):
        # SubBytes + ShiftRows
        a0, a1, a2, a3 = sb[s0], sb[s5], sb[s10], sb[s15]
        a4, a5, a6, a7 = sb[s4], sb[s9], sb[s14], sb[s3]
        a8, a9, a10, a11 = sb[s8], sb[s13], sb[s2], sb[s7]
        a12, a13, a14, a15 = sb[s12], sb[s1], sb[s6], sb[s11]

        rk = rkeys[r]
        s0 = m2[a0] ^ m3[a1] ^ a2 ^ a3 ^ rk[0]
        s1 = a0 ^ m2[a1] ^ m3[a2] ^ a3 ^ rk[1]
        s2 = a0 ^ a1 ^ m2[a2] ^ m3[a3] ^ rk[2]
        s3 = m3[a0] ^ a1 ^ a2 ^ m2[a3] ^ rk[3]

        s4 = m2[a4] ^ m3[a5] ^ a6 ^ a7 ^ rk[4]
        s5 = a4 ^ m2[a5] ^ m3[a6] ^ a7 ^ rk[5]
        s6 = a4 ^ a5 ^ m2[a6] ^ m3[a7] ^ rk[6]
        s7 = m3[a4] ^ a5 ^ a6 ^ m2[a7] ^ rk[7]

        s8 = m2[a8] ^ m3[a9] ^ a10 ^ a11 ^ rk[8]
        s9 = a8 ^ m2[a9] ^ m3[a10] ^ a11 ^ rk[9]
        s10 = a8 ^ a9 ^ m2[a10] ^ m3[a11] ^ rk[10]
        s11 = m3[a8] ^ a9 ^ a10 ^ m2[a11] ^ rk[11]

        s12 = m2[a12] ^ m3[a13] ^ a14 ^ a15 ^ rk[12]
        s13 = a12 ^ m2[a13] ^ m3[a14] ^ a15 ^ rk[13]
        s14 = a12 ^ a13 ^ m2[a14] ^ m3[a15] ^ rk[14]
        s15 = m3[a12] ^ a13 ^ a14 ^ m2[a15] ^ rk[15]

    rk14 = rkeys[14]
    return bytes((
        sb[s0] ^ rk14[0], sb[s5] ^ rk14[1], sb[s10] ^ rk14[2], sb[s15] ^ rk14[3],
        sb[s4] ^ rk14[4], sb[s9] ^ rk14[5], sb[s14] ^ rk14[6], sb[s3] ^ rk14[7],
        sb[s8] ^ rk14[8], sb[s13] ^ rk14[9], sb[s2] ^ rk14[10], sb[s7] ^ rk14[11],
        sb[s12] ^ rk14[12], sb[s1] ^ rk14[13], sb[s6] ^ rk14[14], sb[s11] ^ rk14[15],
    ))


def gf128_mul(x: int, y: int) -> int:
    z = 0
    v = y
    for i in range(127, -1, -1):
        if (x >> i) & 1:
            z ^= v
        if v & 1:
            v = (v >> 1) ^ R_POLY
        else:
            v >>= 1
    return z


def build_ghash_table(h_int: int) -> list[list[int]]:
    # Precompute M[pos][byte_val] for fast 16-XOR GHASH block multiplication
    table: list[list[int]] = []
    for pos in range(16):
        shift = 8 * (15 - pos)
        row = [0] * 256
        for b in range(1, 256):
            row[b] = gf128_mul(b << shift, h_int)
        table.append(row)
    return table


def ghash(h_table: list[list[int]], aad: bytes, ct: bytes) -> bytes:
    y = 0

    def update_padded(data: bytes) -> None:
        nonlocal y
        n = len(data)
        for off in range(0, n, 16):
            blk = data[off:off + 16]
            if len(blk) < 16:
                blk = blk + b"\x00" * (16 - len(blk))
            x = y ^ int.from_bytes(blk, "big")
            xb = x.to_bytes(16, "big")
            acc = 0
            for p in range(16):
                acc ^= h_table[p][xb[p]]
            y = acc

    update_padded(aad)
    update_padded(ct)
    len_blk = (len(aad) * 8).to_bytes(8, "big") + (len(ct) * 8).to_bytes(8, "big")
    x = y ^ int.from_bytes(len_blk, "big")
    xb = x.to_bytes(16, "big")
    acc = 0
    for p in range(16):
        acc ^= h_table[p][xb[p]]
    return acc.to_bytes(16, "big")


def gctr(rkeys: list[list[int]], icb: bytes, data: bytes) -> bytes:
    if not data:
        return b""
    out = bytearray(len(data))
    ctr = int.from_bytes(icb[12:16], "big")
    prefix = icb[:12]
    for off in range(0, len(data), 16):
        cb = prefix + (ctr & 0xFFFFFFFF).to_bytes(4, "big")
        keystream = aes256_encrypt_block(cb, rkeys)
        chunk = data[off:off + 16]
        for i in range(len(chunk)):
            out[off + i] = chunk[i] ^ keystream[i]
        ctr += 1
    return bytes(out)


def aes256_gcm_encrypt(key: bytes, iv: bytes, plaintext: bytes, aad: bytes = b"") -> tuple[bytes, bytes]:
    if len(iv) != 12:
        raise ValueError("This builder uses standard 12-byte (96-bit) GCM IVs")
    rkeys = aes256_key_expansion(key)
    h_bytes = aes256_encrypt_block(b"\x00" * 16, rkeys)
    h_table = build_ghash_table(int.from_bytes(h_bytes, "big"))
    j0 = iv + b"\x00\x00\x00\x01"
    icb = iv + b"\x00\x00\x00\x02"
    ciphertext = gctr(rkeys, icb, plaintext)
    s = ghash(h_table, aad, ciphertext)
    tag = gctr(rkeys, j0, s)
    return ciphertext, tag


def aes256_gcm_decrypt(key: bytes, iv: bytes, ciphertext: bytes, tag: bytes, aad: bytes = b"") -> bytes:
    if len(iv) != 12 or len(tag) != 16:
        raise ValueError("Invalid IV or authentication tag length")
    rkeys = aes256_key_expansion(key)
    h_bytes = aes256_encrypt_block(b"\x00" * 16, rkeys)
    h_table = build_ghash_table(int.from_bytes(h_bytes, "big"))
    j0 = iv + b"\x00\x00\x00\x01"
    s = ghash(h_table, aad, ciphertext)
    expected_tag = gctr(rkeys, j0, s)
    if not secrets.compare_digest(expected_tag, tag):
        raise ValueError("GCM authentication tag mismatch (wrong passphrase or tampered payload)")
    icb = iv + b"\x00\x00\x00\x02"
    return gctr(rkeys, icb, ciphertext)


def run_nist_self_test() -> None:
    # NIST SP 800-38D Test Case 13
    c13, t13 = aes256_gcm_encrypt(bytes(32), bytes(12), b"")
    assert c13 == b"" and t13.hex() == "530f8afbc74536b9a963b4f1c4cb738b", f"NIST TC13 failed: {t13.hex()}"

    # NIST SP 800-38D Test Case 14
    c14, t14 = aes256_gcm_encrypt(bytes(32), bytes(12), bytes(16))
    assert c14.hex() == "cea7403d4d606b6e074ec5d3baf39d18", f"NIST TC14 C failed: {c14.hex()}"
    assert t14.hex() == "d0d1c8a799996bf0265b98b5d48ab919", f"NIST TC14 T failed: {t14.hex()}"

    # NIST SP 800-38D Test Case 15
    k15 = bytes.fromhex("feffe9928665731c6d6a8f9467308308feffe9928665731c6d6a8f9467308308")
    iv15 = bytes.fromhex("cafebabefacedbaddecaf888")
    p15 = bytes.fromhex("d9313225f88406e5a55909c5aff5269a86a7a9531534f7da2e4c303d8a318a721c3c0c95956809532fcf0e2449a6b525b16aedf5aa0de657ba637b391aafd255")
    c15, t15 = aes256_gcm_encrypt(k15, iv15, p15)
    assert c15.hex() == "522dc1f099567d07f47f37a32a84427d643a8cdcbfe5c0c97598a2bd2555d1aa8cb08e48590dbb3da7b08b1056828838c5f61e6393ba7a0abcc9f662898015ad", f"NIST TC15 C failed"
    assert t15.hex() == "b094dac5d93471bdec1a502270e3cc6c", f"NIST TC15 T failed"
    p15_dec = aes256_gcm_decrypt(k15, iv15, c15, t15)
    assert p15_dec == p15, "NIST TC15 decrypt mismatch"


def load_merged_curriculum(root: Path) -> dict:
    src_dir = root / "private-src" / "data"
    ui_meta = json.loads((src_dir / "ui-meta.json").read_text(encoding="utf-8"))
    s1 = json.loads((src_dir / "s1.json").read_text(encoding="utf-8"))
    s2_5 = json.loads((src_dir / "s2_5.json").read_text(encoding="utf-8"))
    s6_10 = json.loads((src_dir / "s6_10.json").read_text(encoding="utf-8"))

    merged = {}
    merged.update(ui_meta)
    merged.update(s1)
    merged.update(s2_5)
    merged.update(s6_10)

    # Validate core structure
    for required_key in ("ui", "sessions", "sessionModules", "stationsRef", "m1", "m2", "m3", "m4", "m5", "m6", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "s10"):
        if required_key not in merged:
            raise KeyError(f"Missing required curriculum section: {required_key}")
        if required_key not in ("sessions", "sessionModules"):
            if "ar" not in merged[required_key] or "en" not in merged[required_key]:
                raise KeyError(f"Section {required_key} missing ar/en bilingual branches")
    return merged


def main() -> int:
    parser = argparse.ArgumentParser(description="Build encrypted or public vault for i Coach | Ihsan Coach.")
    parser.add_argument("--passphrase", default=os.environ.get("ICOACH_PASSPHRASE", "IhsanCoach2026"), help="Cohort passphrase for AES-256-GCM encryption")
    parser.add_argument("--public", action="store_true", help="Write unencrypted public payload (for authenticated hosts only)")
    parser.add_argument("--verify", action="store_true", help="Run NIST SP 800-38D vectors, verify round-trip decrypt, and scan for plaintext leaks")
    args = parser.parse_args()

    root = Path(__file__).resolve().parent.parent
    out_file = root / "data" / "vault.enc.js"
    out_file.parent.mkdir(parents=True, exist_ok=True)

    if args.verify:
        run_nist_self_test()
        print("[OK] NIST SP 800-38D AES-256-GCM Test Cases 13, 14, 15 passed.")

    data = load_merged_curriculum(root)
    payload_bytes = json.dumps(data, ensure_ascii=False, separators=(",", ":")).encode("utf-8")

    if args.public:
        vault_obj = {
            "version": 2,
            "mode": "public",
            "payload": data,
        }
        out_file.write_text(
            "// Public unencrypted vault generated by tools/build-vault.py --public\n"
            + "window.ICOACH_VAULT = "
            + json.dumps(vault_obj, ensure_ascii=False, separators=(",", ":"))
            + ";\n",
            encoding="utf-8",
        )
        print(f"[OK] Public vault written to {out_file} ({len(payload_bytes)} bytes JSON).")
        return 0

    passphrase = args.passphrase
    if not passphrase or len(passphrase) < 6:
        print("[ERR] Passphrase must be at least 6 characters.", file=sys.stderr)
        return 1

    iterations = 300000
    salt = secrets.token_bytes(16)
    iv = secrets.token_bytes(12)
    key = hashlib.pbkdf2_hmac("sha256", passphrase.encode("utf-8"), salt, iterations, dklen=32)

    ct, tag = aes256_gcm_encrypt(key, iv, payload_bytes)
    combined = ct + tag

    vault_obj = {
        "version": 2,
        "mode": "encrypted",
        "kdf": "PBKDF2-SHA256",
        "iterations": iterations,
        "salt": base64.b64encode(salt).decode("ascii"),
        "iv": base64.b64encode(iv).decode("ascii"),
        "ciphertext": base64.b64encode(combined).decode("ascii"),
    }

    js_text = (
        "// AES-256-GCM Encrypted Course Vault generated by tools/build-vault.py\n"
        + "window.ICOACH_VAULT = "
        + json.dumps(vault_obj, ensure_ascii=False, separators=(",", ":"))
        + ";\n"
    )
    out_file.write_text(js_text, encoding="utf-8")
    print(f"[OK] Encrypted vault written to {out_file} ({len(js_text)} chars).")

    if args.verify:
        # Parse back from generated JS file
        raw_js = out_file.read_text(encoding="utf-8")
        json_part = raw_js.split("window.ICOACH_VAULT = ", 1)[1].rstrip().rstrip(";")
        parsed = json.loads(json_part)
        salt_b = base64.b64decode(parsed["salt"])
        iv_b = base64.b64decode(parsed["iv"])
        comb_b = base64.b64decode(parsed["ciphertext"])
        key_verify = hashlib.pbkdf2_hmac("sha256", passphrase.encode("utf-8"), salt_b, parsed["iterations"], dklen=32)
        dec_bytes = aes256_gcm_decrypt(key_verify, iv_b, comb_b[:-16], comb_b[-16:])
        dec_obj = json.loads(dec_bytes.decode("utf-8"))
        assert dec_obj == data, "Round-trip decrypted object does not match source data!"

        for forbidden in ("الإحسان", "Tawakkul", "Hawkins", "PERMA", "البيولوجيا"):
            assert forbidden not in raw_js, f"Plaintext curriculum string leaked in encrypted vault: {forbidden}"
        print("[OK] Round-trip decryption verified & zero plaintext curriculum leaks confirmed.")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
