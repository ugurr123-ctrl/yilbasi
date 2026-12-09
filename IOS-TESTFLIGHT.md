# Yılbaşı — iOS derleme ve iç test

- GitHub dalı: `codemagic/ios-testflight`. Ana dalın yerine geçmez.
- `ios-simulator`: Apple imzası kullanmaz ve hiçbir şey yayımlamaz.
- `ios-testflight`: İmzalı IPA üretip yalnızca App Store Connect'e yükler. Beta incelemesi ve mağaza incelemesi otomatik gönderilmez; mağazada yayınlanmaz.

## Codemagic'e bağlama

1. Codemagic'e mevcut hesapla giriş yap, GitHub uygulamasına yalnızca bu repo için erişim ver ve repoyu ekle.
2. Önce `ios-simulator` iş akışını elle çalıştır. Xcode/Swift Package Manager derlemesi geçtiyse sonraki adıma geç.
3. App Store Connect'te **bu uygulamanın** mevcut kaydını ve Bundle ID'sini doğrula. Yeni kayıt gerekiyorsa önce ad ve Bundle ID üzerinde karar ver. Repodaki varsayılan değer simülatör içindir; Apple kaydı olduğunu varsayma.
4. Codemagic → Team integrations → Developer Portal altında `Yilbasi Apple` adlı App Store Connect entegrasyonunu ekle veya YAML'de mevcut entegrasyon adına güncelle. .p8 anahtarını yalnızca Codemagic'in güvenli entegrasyon ekranına yükle; GitHub'a ekleme.
5. Codemagic'te uygulamaya bağlı `yilbasi_ios` grubuna doğru `IOS_BUNDLE_ID` ve o sürüm için kullanılmamış pozitif `IOS_BUILD_NUMBER` koy. Ardından `ios-testflight` iş akışını el ile çalıştır.
6. App Store Connect → TestFlight'ta derlemenin işlendiğini kontrol et ve uygun iç test grubuna ekle. Fiziksel iPhone'da ilk açılış, izin reddi, ön/arka kamera, mikrofonlu video, fotoğraf paylaşma ve uçak modunda oyun testlerini ayrı ayrı tamamla.

Daha sonra mağaza incelemesi istenirse ekran görüntüleri, destek/gizlilik bağlantıları, yaş derecesi ve uygulama gizliliği beyanı ayrıca kontrol edilmeli. Bu iş akışları incelemeye göndermez.
