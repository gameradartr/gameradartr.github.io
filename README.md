# GameRadar'ı GitHub Pages'te yayımlama

Öğrenci projesi için herkese açık bir depo yeterli. Bilgisayara Node.js kurmak gerekmez. Arşivi aç. Cloudflare dosyaları bu sürümde kullanılmıyor.

## Kurulum

1. https://github.com/new adresinde kendi hesabını seç. Depo adına gameradar yaz. Public seç ve Add README seçeneğini aç. Create repository ile devam et. Bu ad zaten varsa başka bir boş depo adı seç.
2. Depoda Settings → Pages → Build and deployment → Source altında GitHub Actions seç.
3. Code → Add file → Upload files ile index.html, mapping.json ve refresh.mjs dosyalarını birlikte yükle. Commit changes ile main dalına kaydet. Dosyalar depo kökünde olmalı. ZIP dosyasını yükleme.
4. Bilgisayarında .github klasöründeki workflows klasörünü aç. pages.yml dosyasını Not Defteri ile aç ve içeriğini kopyala. GitHub'da Code → Add file → Create new file yolunu izle. Ad alanına tam olarak .github/workflows/pages.yml yaz ve içeriği yapıştır. Commit changes ile main dalına kaydet. Bu son işlem otomatik yayını başlatır.
5. Actions → GameRadar bölümünde önce build, ardından deploy adımının yeşile dönmesini bekle. Settings → Pages içindeki Visit site bağlantısını aç. Varsayılan site adresi https://KULLANICI-ADIN.github.io/gameradar/ olur. Başka depo adı seçtiysen sondaki gameradar kısmı değişir.
6. Adresin sonuna fiyatlar.json ekleyerek yayınlanan veri dosyasını kontrol edebilirsin. Bir kampanyanın bitişini ve bir oyunun mağaza kayıtlarını kontrol et.

## Fiyat güncellemeleri

GitHub Actions yaklaşık altı saatte bir fiyat dosyasını yeniden oluşturmayı dener. Saatler yoğunluğa göre kayabilir. Actions → GameRadar → Run workflow ile elle de başlatabilirsin. Herkese açık bir depoda 60 gün etkinlik olmazsa GitHub zamanlamayı devre dışı bırakabilir. Böyle bir durumda Actions altında Enable workflow ile yeniden aç.

Katalog 1.000 oyunla başlar. Steam bölgesel fiyatları, dünya sıralaması ve Epic haftalık kampanyaları ile belirli Xbox, PlayStation, Epic ve GOG kayıtları sorgulanır. Her mağaza her oyunda yer almaz. Bazı kaynaklar yalnızca tarihli kayıtlardır. Kaynakların erişim ve hız sınırları vardır. Steam kayıtlarının yarısından azı gelir ve Epic kampanya akışı da alınamazsa zamanlanmış yayın durur, önceki yayın korunur. Kısmi eksiklerde sayfa eldeki tarihli fiyatları gösterebilir. Tarayıcı 15 dakikada bir verileri yeniden kontrol eder. Bir teklifin güncelliğini kendi tarihinden ve mağazadan doğrula.

## Yalnızca hızlı önizleme

Yalnızca index.html dosyasını da yükleyebilirsin. Bu durumda Settings → Pages → Deploy from a branch → main → /(root) → Save seç. Katalog ve kayıtlı fiyatlar çalışır. Altı saatlik sunucu güncellemeleri için yukarıdaki GitHub Actions kurulumuna geç. Anahtar, parola veya kişisel dosya yükleme.

## Kaynaklar

- https://docs.github.com/en/pages/quickstart
- https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages
- https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
- https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows
