<p align="center"><img src="web/assets/icon-192.png" width="112" alt="Artigano Vault Lab logo"></p>
<h1 align="center">Artigano Vault Lab</h1>
<p align="center">Learn envelope encryption by exploring an interactive 3D data center.</p>
<p align="center"><img alt="Version 1.0.0" src="https://img.shields.io/badge/version-1.0.0-8b72ec"> <img alt="MIT" src="https://img.shields.io/badge/license-MIT-blue"> <img alt="Platforms" src="https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20macOS%20%7C%20Web-45465c"></p>
<p align="center"><a href="https://github.com/valizadanariman/artigano-vault-lab/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/valizadanariman/artigano-vault-lab/actions/workflows/ci.yml/badge.svg"></a> <a href="https://github.com/valizadanariman/artigano-vault-lab/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/valizadanariman/artigano-vault-lab"></a></p>

## Overview

Artigano Vault Lab is a free, English-language cybersecurity learning environment. Explore a virtual data center, follow an animated cryptographic workflow, or operate the lab yourself. The browser simulation performs actual AES-256-GCM cryptography using Web Crypto while modeling a key management service locally. It is **not** a real HashiCorp Vault instance, penetration-testing platform, or production secret store.

### Features

- **Cinema:** animated encryption, decryption, key rotation and adversary demonstration; automatic or step-by-step playback.
- **Operator:** move between workstation, simulated KMS and record store to complete the encryption/decryption workflow.
- **Adversary:** demonstrate local authorization denial, bounded random-key trials and sample ciphertext tampering. No external attack targets are supported.
- **Inspector:** view the sample DEK, wrapped key, nonce, authentication tag, ciphertext, event log and glossary.
- **Immersive environment:** animated characters, virtual data center, minimap, orbit camera, touch controls, fullscreen and optional synthesized audio.
- **Optional real Vault companion:** separate Python CLI uses authorized Vault Transit endpoints, performs local AES-GCM encryption, stores ciphertext in SQLite, and supports rotation and tamper testing.

## Download

Download the latest version from [GitHub Releases](https://github.com/valizadanariman/artigano-vault-lab/releases/latest) and select a platform asset. The desktop packages are standalone launchers that serve bundled web assets on `127.0.0.1` and open your default browser; they are not native GUI executables. No Python or Node installation is required for the built launcher. A browser supporting WebGL and Web Crypto is required.

| Platform | Release asset |
| --- | --- |
| Windows x64 | `ArtiganoVaultLab-1.0.0-windows-x64.exe` |
| Linux x64 | `ArtiganoVaultLab-1.0.0-linux-x64.tar.gz` |
| Linux ARM64 | `ArtiganoVaultLab-1.0.0-linux-arm64.tar.gz` |
| macOS Intel | `ArtiganoVaultLab-1.0.0-macos-x64.zip` |
| macOS Apple Silicon | `ArtiganoVaultLab-1.0.0-macos-arm64.zip` |
| Web / Android / iOS | GitHub Pages (HTTPS) or `ArtiganoVaultLab-1.0.0-web.zip` served locally |

Linux packages target the glibc environments of the build runners. Alpine/musl, older distributions and uncommon architectures should use the source/browser route. Windows ARM users may need x64 emulation or the browser route. macOS packages are unsigned and not notarized. No native APK or IPA is provided; mobile devices can use the browser or install the PWA where supported.

## Run from source

Requirements: Python 3.10+, Node.js 22, npm and a current browser. From the repository root:

```sh
npm install --ignore-scripts
npm run prepare:web
python launcher.py
```

On systems where the Python command is `python3`, substitute it. The setup copies the pinned Three.js r128 package to the local web directory and requires internet once. The application is designed to work offline after setup; no external CDN is needed. Keep the launcher running and press Ctrl+C to stop it. If the browser does not open, copy the displayed local URL.

### Controls

| Control | Action |
| --- | --- |
| WASD / arrows | Move in game modes |
| E / Space | Interact near a station |
| C / Shift | Crouch in Adversary mode |
| F | Local random-key demonstration in Adversary mode |
| Mouse drag / scroll | Orbit and zoom |
| Touch joystick / action buttons | Mobile movement and interaction |

Start with Cinema → Encrypt, then Decrypt, Rotate key and Decrypt again. Select an encrypted sample in Records before running Attack demo. For game mode, choose Operator, move close to the highlighted station, then interact. Reset Lab discards all temporary records and keys. Refreshing has the same effect.

## Architecture

```mermaid
flowchart LR
  A[Workstation] -->|Request DEK| K[Simulated KMS]
  K -->|Unwrapped and wrapped DEK| A
  A -->|Local AES-256-GCM| D[Encrypted record store]
  D -->|Wrapped DEK| K
  K -->|Unwrapped DEK| A
```

The optional real client is isolated from the web simulation. See [REAL_VAULT.md](docs/REAL_VAULT.md) for the authorized Transit setup, least-privilege policy and commands. It is distributed as Python source, not integrated into the executable's 3D controls.

## Tests and build

```sh
npm test
python -m pip install -r requirements.txt
python -m unittest discover -s tests -v
python -m pip install pyinstaller
python scripts/build.py
```

For a browser smoke test, install Playwright and its Chromium browser, then run `python tests/browser_smoke.py`. The CI workflow runs the crypto tests and WebGL smoke test. Release automation builds five platform targets and uploads checksums. The first release workflow is restricted to tag `v1.0.0` to prevent accidental mismatched version names; update it and version references for subsequent releases.

## Project status and limitations

The browser lab and Windows x64 standalone launcher were smoke-tested locally; the Python unit tests pass in Python 3.12. GitHub Actions runs the JavaScript, Python and browser smoke tests and builds the Linux and macOS assets for tagged releases. The real Vault requests in the Python tests are mocked, and a live Vault integration has not been verified. Linux packages target runner-compatible glibc systems; Alpine/musl and older distributions are not guaranteed. Three.js r128 is a legacy compatibility dependency retained from the original prototype; review and upgrade it before production use. The simulated key service and its tokens share the browser context; they provide no isolation from browser developer tools or malicious local code. Memory zeroization is best-effort, not guaranteed. Use fictional samples only. No third-party affiliation or endorsement is implied.

## Documentation

- [Quick start](docs/QUICKSTART.md)
- [Real Vault lab](docs/REAL_VAULT.md)
- [Publishing guide (Azerbaijani)](docs/PUBLISH_AZ.md)
- [Changelog](CHANGELOG.md) · [Security](SECURITY.md) · [Contributing](CONTRIBUTING.md)

## License

MIT — Copyright (c) 2026 Artigano. Third-party components retain their own licenses; see [THIRD_PARTY.md](THIRD_PARTY.md). The proposed MIT license assumes the maintainer has the rights to publish the supplied source.
