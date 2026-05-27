# Kura

Katılımcı isimlerini gir, tek tıkla rastgele sırala. Vanilya HTML/CSS/JS — derleme adımı yok.

- Sol panelden tek tek isim ekle (Enter veya **Ekle**).
- Sağdaki **Rastgele Sırala**'ya bas, 1, 2, 3, … şeklinde sıralansın.
- İsimler tarayıcıda `localStorage`'a kaydedilir; sayfayı yenilemek listeyi kaybetmez.
- Rastgelelik için `crypto.getRandomValues` üzerine kurulu **Fisher–Yates** kullanılır.

## Yerel çalıştırma

`index.html`'i çift tıklayarak aç — yeterli. İstersen küçük bir sunucu:

```sh
python -m http.server 8000
# http://localhost:8000
```

## Yayına alma

`main` dalına her push, `.github/workflows/deploy.yml` üzerinden GitHub Pages'e otomatik deploy eder.
İlk seferinde repo ayarlarından **Settings → Pages → Build and deployment → Source = GitHub Actions** seçili olmalı.
