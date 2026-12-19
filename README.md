# GameRadar Türkiye

[Oyun fiyatlarını karşılaştır](https://omerberkyamaner.github.io/gameradar/)

GameRadar, 1.015 oyunu Türkiye mağaza fiyatlarına göre karşılaştırır. Yalnızca Steam, EA, Epic Games, Xbox, Ubisoft ve GOG teklifleri gösterilir. Bir mağazada fiyatı teyit edilemeyen oyunlar için başka bölgelerin fiyatları kullanılmaz. Mağaza arama bağlantıları en düşük fiyat hesabına katılmaz.

## Veri kaynakları

- Steam Türkiye için TR mağaza kataloğu kullanılır. Ana sayfada Steam dünya popülerliği sıralaması korunur.
- EA Türkiye için resmî oyun ve yardım sayfalarında doğrulanabilen temel oyunlar kullanılır. EA Play abonelikleri oyun fiyatı değildir.
- Epic Games Türkiye için haftalık ücretsiz oyunlar Epic kampanya akışından, seçili ürünler için Türkiye fiyatları mağaza kayıtları ve bölgeye özel egdata sorgularından gelir.
- Xbox Türkiye için Microsoft ürün kataloğunun TR pazarı kullanılır. PC ve konsol sürümleri ayrı gösterilir.
- Ubisoft Türkiye için Türkiye mağazasındaki standart sürümlerin TL fiyatları kullanılır.
- GOG için Türkiye bölgesinden dönen katalog kayıtları tam ad eşleştirmesiyle seçilir.

Kapsam kaynaklara göre değişir. Tüm oyunların altı mağazada da bulunması veya güncellenmesi beklenmez. ₺ mağazanın kendi TL tutarını, ≈₺ Türkiye'de dövizle satılan oyunun Frankfurter kuruyla yaklaşık TL karşılığını gösterir. Kayıt işaretli tutarlar eski olabilir. Fiyatı ve sürümü mağazada kontrol et.

## Güncellemeler

GitHub Actions altı saatte bir verileri derlemeyi dener. Site açıkken son veri dosyası 15 dakikada bir kontrol edilir. Steam kataloğunun büyük bölümü alınamazsa önceki yayın korunur. Ücretsiz kampanyalar bitiş saatinde gizlenir. Kaynakta fiyat görünmezse karşılaştırmaya tahmini ücret eklenmez.

Node.js 24 ile yerelde veri derlemek için `node refresh.mjs` çalıştırılır. GitHub Pages yalnızca üretilen `_site` dizinini yayımlar. `mapping.json` oyun ve mağaza kimliklerini, `index.html` arayüzü ve tarihli başlangıç verilerini içerir.
