# Quick start

Download the latest release from [GitHub Releases](https://github.com/valizadanariman/artigano-vault-lab/releases/latest). Windows: run the EXE. Linux: extract the archive, then `chmod +x ArtiganoVaultLab && ./ArtiganoVaultLab`. macOS: extract the ZIP and launch the executable from Terminal (`chmod +x ArtiganoVaultLab` then `./ArtiganoVaultLab`). The launcher opens your default browser on a local URL; keep the console open. The builds are unsigned; check the SHA256 digest against the release checksums and inspect the source if needed. If OS security blocks execution, use the source or HTTPS web version rather than disabling protection.

For a source installation run `npm install --ignore-scripts`, `npm run prepare:web`, and `python launcher.py` (or `python3`). A current browser with WebGL and Web Crypto is required. No remote server is needed for the simulation. Mobile users can open the deployed GitHub Pages HTTPS URL and use their browser's install/add-to-home-screen feature if supported. The initial successful online load is required before offline cache use. The 3D lab never connects to the real Vault companion.

Use only fictional samples. The in-memory simulation resets on reload. Start in Cinema mode and encrypt, decrypt, rotate and run the attack demo. See README for game controls.
