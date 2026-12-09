# GitHub-da Artigano Vault Lab v1.0.0 yayımlama təlimatı

Bu sənəd repozitoriya sahibinə aiddir. İstifadəçi interfeysi, əsas README və release mətnləri ingiliscədir.

## 1. Lokal yoxlama

ZIP-i çıxart, `artigano-vault-lab` qovluğunu VS Code-da aç. Node.js 22, Python 3.12 və Git quraşdır. Windows terminalında:

```sh
npm install --ignore-scripts
npm run prepare:web
npm test
python -m pip install -r requirements.txt
python -m unittest discover -s tests -v
python launcher.py
```

Brauzerdə Ready mesajını, Cinema şifrələmə/deşifrələməni, rotasiyanı, Operator və Adversary rejimini yoxla. Test məlumatı istifadə et. Python companion ayrıca işləyir. Qeyd: tam 3D sınağı və real Vault bağlantısı hazırlanma mühitində yoxlanılmayıb.

## 2. Public repository

1. https://desktop.github.com/ ünvanından GitHub Desktop quraşdır və hesabına daxil ol. Linux-da rəsmi GitHub Desktop yoxdur; Git CLI və ya brauzerdən istifadə et.
2. VS Code terminalında `git init -b main` yaz.
3. Desktop > File > Add Local Repository > ZIP-dən çıxan `artigano-vault-lab` qovluğu.
4. Changes hissəsində `.github`, README, LICENSE, web, scripts, tests və docs göründüyünü yoxla. Token, .env, records.db, node_modules, dist göndərilməməlidir.
5. Summary: `feat: initial public release of Artigano Vault Lab`
6. Description: `Introduce the English 3D encryption training lab, Artigano branding, real Vault companion, automated tests, cross-platform builds and documentation.`
7. Commit to main > Publish repository. Name: `artigano-vault-lab`. Description: `Interactive 3D envelope encryption and Vault Transit training lab by Artigano.` Keep this code private işarəsini çıxar, Publish bas.
8. Brauzerdə repo > About dişli çarxı > Topics: `artigano`, `cybersecurity`, `encryption`, `vault`, `kms`, `aes-gcm`, `threejs`, `education`, `simulation`, `webgl`, `pwa`, `open-source`.
9. LICENSE-dəki MIT seçimini yalnız orijinal kodu yayımlamaq hüququn varsa saxla. Settings > Security / Code security bölməsində private vulnerability reporting və Dependabot seçimlərini yoxla.

CLI alternativi: GitHub.com-da boş public repo yarat (README, gitignore, license əlavə etmə). `git init -b main`, `git add .`, `git commit -m "feat: initial public release of Artigano Vault Lab"`, `git remote add origin https://github.com/YOUR_USERNAME/artigano-vault-lab.git`, `git push -u origin main`. YOUR_USERNAME hissəsini öz istifadəçi adınla əvəz et. GitHub hesabının autentifikasiyasını istifadə et; şifrə/tokeni kodda saxlamamalısan.

## 3. CI və GitHub Pages

Repo > Actions > CI nəticələrini yoxla. Yaşıl nəticə olmalıdır. Sonra Settings > Pages > Build and deployment > Source: GitHub Actions. Actions > Publish web lab > Run workflow (main). Uğurlu deployment-dən sonra Pages ünvanı Settings > Pages-də görünür: `https://YOUR_USERNAME.github.io/artigano-vault-lab/`. Bu linki About > Website sahəsinə qoy. Android və iOS-da linki açıb brauzerin Install / Add to Home Screen seçimini istifadə etmək olar; APK/IPA deyil. PWA-nın offline istifadəsi ilk uğurlu keşləmədən asılıdır.

## 4. Release

CI keçəndən və öz cihazında 3D rejimlərini yoxladıqdan sonra terminalda:

```sh
git tag -a v1.0.0 -m "Artigano Vault Lab v1.0.0"
git push origin v1.0.0
```

Actions > Build and publish release workflow açılacaq. Beş platforma build-i bitəndə publish işi GitHub Releases bölməsinə faylları, web ZIP-i və SHA256SUMS.txt-ni əlavə edəcək. Repo > Releases > v1.0.0 > Assets-də EXE və digər arxivlər görünəcək. Hər hansı build qırmızı olarsa, Actions logunu yoxla, səbəbini düzəlt və uğursuz işi yenidən işə sal. Eyni tag ilə artıq yayımlanmış release-i səssiz dəyişmə; yeni versiya üçün package.json, launcher, HTML, manifest/cache, build skripti, release workflow və changelog versiyalarını birlikdə yenilə.

Windows istifadəçisi `.exe` faylını birbaşa yükləyə bilər. Linux üçün tar.gz, macOS üçün zip. Bunlar lokal brauzeri açan launcherlərdir, native GUI deyil. Rəqəmsal imza yoxdur, Linux binary uyğunluğu glibc-dən asılıdır. Bütün distrolar və mobil cihazlar üçün alternativ web/PWA mövcuddur (WebGL və Web Crypto dəstəyi şərtdir). GitHub Actions-da standart public runner istifadəsi platformanın cari qaydalarına tabedir.

## 5. README, release notes və gələcək layihələr

README.md avtomatik əsas səhifədə görünəcək. Logo və ikonlar web/assets qovluğundadır. Release mətni docs/RELEASE_NOTES.md-dən götürülür. Issues, PR və təhlükəsizlik sənədləri hazırdır. Uğurlu real 3D ekran görüntüsünü sonradan README-yə əlavə etmək olar. Saxta screenshot və ya sınaq nəticəsi paylaşma.

Rəsmi sənədlər: https://docs.github.com/en/desktop/overview/creating-your-first-repository-using-github-desktop ; https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site ; https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases
