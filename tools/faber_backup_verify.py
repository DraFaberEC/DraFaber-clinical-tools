#!/usr/bin/env python3
"""Verify a decrypted Faber backup tar stream; never writes clinical files.
Manifest must be first member, JSON mapping relative filenames to SHA-256 hex.
Run with pipefail: gpg --decrypt backup.tar.gpg | python3 faber_backup_verify.py
A success requires BOTH processes to exit zero. No credentials are handled here.
"""
import hashlib
import json
import re
import sys
import tarfile
from pathlib import PurePosixPath

REQUIRED = {'roles.sql', 'schema.sql', 'data.sql', 'inventory.json'}

def safe_name(name):
    p = PurePosixPath(name)
    return (not p.is_absolute() and bool(p.parts) and '..' not in p.parts
            and name == p.as_posix() and '\\' not in name and name != '.')

def verify(stream):
    with tarfile.open(fileobj=stream, mode='r|') as archive:
        first = archive.next()
        if first is None or first.name != 'manifest.json' or not first.isfile() or first.size > 16*1024*1024:
            raise ValueError('Invalid manifest')
        def unique(pairs):
            result = {}
            for key, value in pairs:
                if key in result:
                    raise ValueError('Duplicate manifest entry')
                result[key] = value
            return result
        expected = json.load(archive.extractfile(first), object_pairs_hook=unique)
        if not isinstance(expected, dict) or not REQUIRED <= expected.keys():
            raise ValueError('Missing required backup files')
        if any(not safe_name(n) or n == 'manifest.json' or not isinstance(h, str) or not re.fullmatch(r'[0-9a-f]{64}', h) for n,h in expected.items()):
            raise ValueError('Invalid manifest entries')
        seen = set()
        while (member := archive.next()) is not None:
            name = member.name
            if not member.isfile() or name not in expected or name in seen:
                raise ValueError('Unexpected archive member')
            digest = hashlib.sha256()
            with archive.extractfile(member) as data:
                for chunk in iter(lambda: data.read(1024*1024), b''):
                    digest.update(chunk)
            if digest.hexdigest() != expected[name]:
                raise ValueError('Integrity check failed')
            seen.add(name)
        if seen != expected.keys():
            raise ValueError('Missing archive member')
    # Drain remaining input so GPG can finish integrity authentication.
    while stream.read(1024*1024):
        pass
    return len(seen)

if __name__ == '__main__':
    try:
        count = verify(sys.stdin.buffer)
        print(f'Manifest verified: {count} files; also check decrypt exit status.')
    except (ValueError, OSError, tarfile.TarError, TypeError):
        print('Backup verification failed.', file=sys.stderr)
        sys.exit(1)
