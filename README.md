# GameRadar Türkiye | 20 Aralık 2026

Bu sürüm yerel önizlemedir. GitHub'a gönderilmedi. Depo ve mevcut yayın [gameradartr.github.io](https://gameradartr.github.io/) adresine taşınmış durumda.

## Önizlemeyi deneme

index.html dosyasını tarayıcıda aç. Üstteki üç kısayol RDR2, Dota 2 ve Stardew Valley karşılaştırmalarını açar. İki cihaz sınıfı ayrıdır. PC seçiliyken Xbox mağazasının PC ürünleri de listelenebilir. Cihaz desteği belirsiz ortak kayıtlar ve farklı sürümler elenir. Tek fiyat varsa en düşük etiketi yoktur.

Listem için oyun ayrıntısına TL hedefi girip Kaydet'i seç. Oyun listeye eklenir. Tarayıcı, aynı cihaz ve sürümde gördüğü en düşük güncel TL fiyatını yeni kayıtla karşılaştırır. Fiyat düştüyse ve hedefe ulaştıysa site içinde uyarı gösterir. Eski fiyatlar, yinelenen kontroller ve başlangıçta hedefin altında kalan fiyat bir düşüş sayılmaz. İlk karşılaştırılabilir kayıt başlangıç noktasıdır. Liste, geçmiş ve hedefler bu tarayıcıya aittir. Yerel dosya ve yayımlanmış site farklı depolama alanları kullanır. Harici bildirim ve kapalı tarayıcıda uyarı yoktur.

## Fiyat güvenilirliği

- Kayıtlar mağazaya, oyuna, cihaz sınıfına, sürüme ve para birimine göre ayrılır. Türkiye bölge seçimi olmadan farklı ülkelerin teklifleri karşılaştırılmaz. Steam ve GOG için Türkiye USD fiyatı, kayıtla gelen USD/TRY kuruyla çevrilir. Kur beş günlük geçerlilik sınırını aşarsa ücretli USD teklifi kullanılamaz. Fiyat geçmişi orijinal para birimindedir. Kur değişimi TL hedefini etkileyebilir.
- Altı saatlik süre ve bilinen kampanya bitişi geçince kayıt sıralamadan çıkar. İçe alınan eski veri için kaynak turunun zaman damgası, yeni toplama kodunda başarılı mağaza isteğinin saati kullanılır. Mağazadan elle okunan tutarlar işaretlenir ve otomatik kontrolde kendi saatleri ileri alınmaz.
- En fazla 30 gün ve seri başına 150 kayıt korunur. Tek kayıtla grafik çizilmez. Tarayıcı, gördüğü doğrulanmış kayıtları tutar. Sunucuda geçmişin ortak arşivde birikmesi ancak yeni sürüm yayımlandığında başlar. Mevcut site geçmiş dosyasını henüz üretmiyor.
- Haftalık ücretsiz oyun Epic Türkiye kampanya akışından gelir, süresi dolduğunda gizlenir. Ücretli Epic sorgusu 401 veya 403 döndürdüğünde ek sorgular durur. Mevcut bağlantılar dışında servis, hesap ya da API anahtarı eklenmedi.

## İlk sürümün sabah kontrolü

Aşağıdaki sayılar 400 Epic ürünü ve Battlefield eklemelerinden öncesine ait. Güncel katalog bilgileri [DEVIR.md](DEVIR.md) dosyasında.

20 Aralık 08.12 TSİ [yayın kaydı](https://github.com/gameradartr/gameradartr.github.io/actions/runs/50584691114) ve 09.38–09.42 arası doğrudan mağaza kontrollerine dayanır. Sayılar teklif adedidir. Aynı oyun farklı mağazalarda bulunabilir. 1.019 ana katalog kaydına bir haftalık oyun eklendi. Katalogda yer almak güncel fiyat garantisi vermez.

| Mağaza | Karşılaştırmaya uygun kayıt | Sınır |
| --- | ---: | --- |
| Steam | 946 | 943 otomatik, 3 elle kontrol edildi. Paket, tutarsız ad ve sürüm eşleşmeleri elendi. |
| EA | 2 | Yalnız ücretsiz Apex Legends ve The Sims 4. Ücretli oyun fiyatı doğrulanamadı. |
| Epic Games | 2 | 1000xRESIST kampanyası ve elle doğrulanan RDR2. Ücretli otomatik akış sıfır sonuç verdi. |
| Xbox | 19 | 9 PC, 10 konsol. 8 belirsiz ortak cihaz kaydı dışarıda. |
| Ubisoft | 8 | Eşleşen standart sürümler. |
| GOG | 32 | Türkiye kataloğunda eşleşen ürünler. |

- RDR2 PC standart sürümü [Epic Türkiye](https://store.epicgames.com/tr/p/red-dead-redemption-2) 574,75 TL ve [Steam Türkiye](https://store.steampowered.com/app/1174180/?cc=tr) 14,99 USD. Kur 18 Aralık 51,417 TL, yaklaşık tutar 770,74 TL. Ultimate sürüm ve iki oyunluk paket hariç.
- Dota 2 Steam Türkiye'de ücretsiz. Stardew Valley PC tarafında Xbox mağazası 50,14 TL, Steam 3,59 USD, GOG 5,99 USD. 39 TL konsol kaydı PC için en ucuz olarak seçilmiyor.
- Chrome'da 360, 390, 1280 piksel genişliklerde arama, fiyat penceresi, kampanya, GOG filtresi, cihaz sekmeleri, hedef kaydı, grafik, Listem'den çıkarma ve indirimler testleri geçti. Gerçek telefon veya Safari testi yapılmadı.
- Hedefe düşüş ve veri eskimesi kontrollü testlerle doğrulandı. Gerçek bir indirim beklenmedi. Test tutarları yayına ve arşive yazılmaz.
- [00.25 çalışması](https://github.com/gameradartr/gameradartr.github.io/actions/runs/50541695104) ve [08.12 çalışması](https://github.com/gameradartr/gameradartr.github.io/actions/runs/50584691114) GitHub'da Scheduled ve başarılı. Varsayılan dalda UTC 00.17, 06.17, 12.17, 18.17 planı var. GitHub gecikmesi nedeniyle gerçek aralık 7 saat 47 dakika oldu. Bilgisayar kapatılmadı, güç durumu gözlemlenmedi. Sunucuda ubuntu-latest kullanılıyor. [GitHub zamanlama belgeleri](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule) gecikmeleri ve herkese açık depoda 60 günlük hareketsizlik sınırını açıklar.

## Geliştirme ve denetim

- Node.js 24 ile arşiv kökünde `node test.mjs` ve `node build-test.mjs` çalıştırılabilir. İlk test sabit tarihli verilerle arayüz davranışını sınar. İkinci test 42 Steam isteğini, iki zamanlanmış turu, Epic 401 yanıtını ve katalog eşitlemeyi ağsız ortamda canlandırır. Geçici sonuçlar bellekte tutulur. Testler gerçek bir sunucu dağıtımı yapmaz.
- GitHub Actions yalnız _site dizinini yayınlar. Derlemede mapping.json gömülü katalogla eşitlenir. Fiyat arşivi için mevcut yayının _prev/fiyatlar.json kopyası gerekir. Kopya alınamazsa mevcut yayının üzerine yazılmaz. Bu paket mevcut GameRadar yayınına yöneliktir.
- Gemini'deki fikirler GitHub ile karşılaştırıldı. Epic yedek düzeltmesi depoda mevcuttu. Gömülü katalog eşitlemesi ve eski fiyatın zamanını koruma denetlendi. Detroit ve Beyond eklendi. Öneri aşamasındaki 1.000 oyunluk toplu ekleme çalıştırılmadı.

