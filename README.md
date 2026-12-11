# Səhhətim

> **Sənin səhhətin, sənin seçimin.**  
> Qida məhsulunun sənə və ailənə uyğun olub-olmadığını bir skanla öyrən.

[![License: MPL 2.0](https://img.shields.io/badge/License-MPL_2.0-brightgreen.svg)](https://opensource.org/licenses/MPL-2.0)
[![Platform](https://img.shields.io/badge/Platform-Android%20%7C%20iOS%20%7C%20Web-blue.svg)](#texnologiyalar)
[![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB.svg?logo=react&logoColor=white)](https://reactnative.dev/)
[![Expo](https://img.shields.io/badge/Expo-SDK%2058-000020.svg?logo=expo&logoColor=white)](https://expo.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6.svg?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

**Səhhətim** — supermarket rəflərində qida məhsullarının tərkibini saniyələr ərzində analiz edən, allergiya, pəhriz və halal tələblərinə uyğunluğu **svetofor sistemi** (Yaşıl / Sarı / Qırmızı) ilə göstərən açıq mənbəli mobil və veb tətbiqidir.

---

## Yükləmə (Android)

Əksər müasir Android telefonlar üçün aşağıdakı düyməyə toxunaraq birbaşa quraşdırma faylını yükləyə bilərsiniz:

[![Android APK Yüklə - ARM64](https://img.shields.io/badge/Android_APK_Y%C3%BCkl%C9%99-ARM64-3DDC84?style=for-the-badge&logo=android&logoColor=white)](https://github.com/<ISTIFADECI_ADI>/sehhetim/releases/latest/download/sehhetim-arm64-v8a.apk)

Digər cihazlar üçün: [Universal APK](https://github.com/<ISTIFADECI_ADI>/sehhetim/releases/latest/download/sehhetim-universal.apk) · [Bütün versiyalar (32-bit, x86, ZIP)](https://github.com/<ISTIFADECI_ADI>/sehhetim/releases/latest)

---

## Mündəricat

- [Yükləmə (Android)](#yükləmə-android)
- [Əsas İmkanlar](#əsas-imkanlar)
- [Qiymətləndirmə Sistemi](#qiymətləndirmə-sistemi)
- [Texnologiyalar](#texnologiyalar)
- [Layihə Strukturu](#layihə-strukturu)
- [Quraşdırma və İşə Salma](#quraşdırma-və-işə-salma)
- [AI İnteqrasiyası (İstəyə bağlı)](#ai-inteqrasiyası-istəyə-bağlı)
- [Gələcək Planlar](#gələcək-planlar)
- [Töhfə Vermək](#töhfə-vermək)
- [Müəlliflər](#müəlliflər)
- [Məsuliyyətdən İmtina](#məsuliyyətdən-imtina)
- [Lisenziya](#lisenziya)

---

## Əsas İmkanlar

- **Barkod Skanı:** Məhsulun barkodunu kamera ilə oxudur və **Open Food Facts** açıq bazasından məlumatları gətirir.
- **AI ilə Şəkildən Oxuma:** Bazada olmayan məhsulların tərkib hissəsinin şəklini çəkərək **Gemini**, **Groq** və ya **Claude** vasitəsilə avtomatik analiz edir.
- **Svetofor Qərar Sistemi:** Profilinizə uyğun olaraq **Yaşıl (Uyğun)**, **Sarı (Diqqət)** və ya **Qırmızı (Uyğun deyil)** nəticə, *«Niyə belə?»* izahı və səhhət balına görə daha sağlam alternativlər təqdim edir.
- **Allergiya, Pəhriz və İstənilməyənlər:**
  - **12 əsas allergen:** süd, qlüten, fıstıq, dəniz məhsulları, xardal, kərəviz, sulfitlər, lupin və s.
  - **Pəhriz rejimləri:** vegetarian, vegan, laktoza dözümsüzlüyü, az duz.
  - **İstənilməyən maddələr:** palma yağı, nitrit, kofein və s.
  - Çoxdilli tərkib tanıma (AZ, EN, RU, TR, DE, FR, ES, IT açar sözləri).
- **3 Səviyyəli Halal Yoxlaması:** Məhsulun və qatqıların statusunu *Uyğun*, *Şübhəli* və *Haram* (məs. E120 Karmin, E542 Sümük fosfatı, E904 Şellak) olaraq təsnif edir.
- **İnteraktiv E-Qatqı Kataloqu:** Təxminən **250 qida qatqısı** üçün kateqoriya, status filtrləri, sinonim axtarışı və ətraflı izah kartları.
- **İki Məhsulun Müqayisəsi:** Skan, əl ilə barkod, tarixçə və ya saxlanılanlardan iki məhsulu seçib səhhət balı, Nutri-Score, NOVA, allergenlər, qatqılar və 100 q üzrə qida dəyərləri əsasında yan-yana müqayisə.
- **Ailə Profilləri:** *Özüm, Uşağım, Anam, Atam* kimi ayrı-ayrı profillər, hazır şablonlar (*Uşaq həssaslığı*, *Az duz*) və bir skanda bütün ailə üzvləri üçün status görünüşü.
- **İkidilli İnterfeys:** Tam **Azərbaycan** və **İngilis** dili dəstəyi.

---

## Qiymətləndirmə Sistemi

| Göstərici | Şkala | İzah |
| :--- | :--- | :--- |
| **Səhhət balı** | `0 – 100` | Şəkər, duz, yağ, kalori, riskli qatqılar və palma yağına görə hesablanır (`75+` yaxşı, `50–74` orta, `<50` zəif). |
| **Nutri-Score** | `A – E` | Ümumi qidalanma keyfiyyəti (`A` ən yaxşı, `E` ən zəif). |
| **NOVA** | `1 – 4` | Emal dərəcəsi (`1` təbii/az emal olunmuş, `4` ultra-emal olunmuş qida). |
| **Qida dəyərləri** | `100 q üzrə` | Kalori, yağ, doymuş yağ, karbohidrat, şəkər (kub qənd ekvivalenti ilə), zülal və duz göstəriciləri. |

---

## Texnologiyalar

| Sahə | Texnologiya |
| :--- | :--- |
| **Mobil və Veb Framework** | React Native `0.88`, Expo `~58`, React `19` |
| **Dil** | TypeScript `~6.0` |
| **Məhsul Bazası** | Open Food Facts API |
| **AI Analiz (OCR / Tərkib)** | Google Gemini / Groq / Anthropic Claude |
| **Təhlükəsiz Yaddaş** | `expo-secure-store` (API açarları), `@react-native-async-storage/async-storage` (profillər və tarixçə) |
| **Kamera və Media** | `expo-camera`, `expo-image-picker` |

---

## Layihə Strukturu

```text
sehhetim/
├── App.tsx                  # Əsas tətbiq axını, naviqasiya və state idarəetməsi
├── index.ts                 # Giriş nöqtəsi
├── app.json                 # Expo konfiqurasiyası və cihaz icazələri
├── assets/                  # Tətbiq ikonları, splash ekranı və favicon
├── DEYISIKLIKLER.md         # Versiya tarixçəsi (Changelog)
└── src/
    ├── engine.ts            # Tərkib analizi, Səhhət balı, Open Food Facts və AI mühərriki
    ├── data.ts              # ~250 E-qatqı, allergen və çoxdilli açar söz bazası
    ├── i18n.tsx             # Azərbaycan və İngilis dili tərcümə sistemi
    ├── theme.tsx            # Dizayn sistemi, rəng palitrası və ortaq komponentlər
    ├── visual.tsx           # Loqo, svetofor və vizual qrafik komponentlər
    └── screens/
        ├── home.tsx         # Ana ekran və sürətli ailə üzvü keçidi
        ├── scan.tsx         # Barkod skanı və AI şəkil çəkmə ekranı
        ├── result.tsx       # Svetofor qərarı, "Niyə belə?" və ailə uyğunluğu
        ├── compare.tsx      # İki məhsulun yan-yana müqayisəsi
        ├── info.tsx         # E-qatqı kataloqu, Nutri-Score və NOVA məlumatları
        ├── lists.tsx        # Tarixçə və saxlanılan məhsullar
        ├── form.tsx         # Əl ilə məhsul əlavə etmə və redaktə forması
        ├── profile.tsx      # Qarşılama və ailə profillərinin idarəetməsi
        └── settings.tsx     # Dil, AI açarı və yaddaş idarəetməsi
```

---

## Quraşdırma və İşə Salma

### Tələblər
- [Node.js](https://nodejs.org/) (v22 və ya daha yuxarı)
- Telefon üçün [Expo Go](https://expo.dev/go) tətbiqi (Android / iOS)

### Addımlar

1. Repozitoriyanı klonlayın:
   ```bash
   git clone [https://github.com/](https://github.com/)<ISTIFADECI_ADI>/sehhetim.git
   cd sehhetim
   ```

2. Asılılıqları quraşdırın:
   ```bash
   npm install
   ```

3. Tətbiqi başladın:
   ```bash
   npx expo start
   ```

4. Açılan QR kodu telefonunuzda **Expo Go** ilə skan edin və ya aşağıdakı komandalarla birbaşa platformada açın:
   ```bash
   npx expo start --android   # Android emulyator / cihaz
   npx expo start --ios       # iOS simulyator (macOS)
   npx expo start --web       # Brauzer (Web)
   ```

---

## AI İnteqrasiyası (İstəyə bağlı)

Barkod skanı və Open Food Facts axtarışı API açarı olmadan işləyir. Bazada tapılmayan məhsulların qablaşdırma şəklindən tərkibini oxumaq üçün:

1. Tətbiqdə **Parametrlər → AI açarı** bölməsinə keçin.
2. **Gemini**, **Groq** və ya **Claude** provayderlərindən birini seçib öz API açarınızı daxil edin.
3. Açar yalnız cihazınızın təhlükəsiz yaddaşında (`expo-secure-store` — iOS Keychain / Android Keystore) saxlanılır və üçüncü tərəf serverlərə ötürülmür.

---

## Gələcək Planlar

- [ ] Gündəlik yemək təklifləri
- [ ] Yeməyin adına görə uyğun məhsul axtarışı
- [ ] Yerli (Azərbaycan bazarı) məhsul bazasının genişləndirilməsi

---

## Töhfə Vermək

Töhfələrə açığıq. Kodda təkmilləşdirmə və ya E-qatqı bazasında düzəliş etmək üçün:

1. Repozitoriyanı **Fork** edin.
2. Yeni budaq yaradın: `git checkout -b feature/yeni-imkan`
3. Dəyişikliklərinizi qeyd edin: `git commit -m "feat: yeni imkan əlavə edildi"`
4. Budağı göndərin: `git push origin feature/yeni-imkan`
5. **Pull Request** açın.

---

## Müəlliflər

- **Nicat Ələkbərov** — [@alakbarov-nijat](https://github.com/alakbarov-nijat)
- **Ülvi Əkbərli** — [@Ulvii50](https://github.com/Ulvii50)
- **Mahir Xasıyev** — [@Khasiyev28](https://github.com/Khasiyev28)
- **Nuralı Hüseyinli** — [@huseynlin](https://github.com/huseynlin)

---

## Məsuliyyətdən İmtina

Bu tətbiq yalnız məlumatlandırma məqsədi daşıyır və **həkim, dietoloq və ya tibbi məsləhəti əvəz etmir**. Ciddi qida allergiyaları və ya tibbi pəhrizlər zamanı məhsulun orijinal qablaşdırma etiketini mütləq şəxsən yoxlayın.

---

## Lisenziya

Bu layihə **Mozilla Public License 2.0 (MPL-2.0)** lisenziyası ilə yayımlanır. Ətraflı məlumat üçün [`LICENSE`](./LICENSE) faylına baxın.

> **Qısa izah:** Kodu istifadə edə, dəyişdirə və yaya bilərsiniz; lakin bu layihəyə aid mövcud fayllarda etdiyiniz bütün dəyişikliklər **MPL-2.0** lisenziyası altında açıq mənbə kimi paylaşılmalıdır.
