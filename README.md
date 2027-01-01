# Rus tili — 85 ta Imtihon Testi

Rus tili yakuniy imtihoni uchun `rus_tili_85_test_qiyin.json` bazasi asosida ishlaydigan, backend talab qilmaydigan zamonaviy va tezkor statik web-ilova (HTML, CSS, Vanilla JS).

## Asosiy imkoniyatlar

- **Dinamik ma’lumot yuklash:** Barcha 85 ta savol va 8 ta bo‘lim `fetch('./rus_tili_85_test_qiyin.json')` orqali yuklanadi.
- **3 ta ish rejimi:**
  - **Mashq rejimi (O‘rganish):** Barcha 85 ta savol yoki 8 ta mavzuviy bo‘limdan birini tanlab ishlash, ixtiyoriy *«Tarjimani ko‘rish»* tugmasi, darhol yashil/qizil tekshirish hamda 2 blokli o‘zbekcha izoh (*Savol tarjimasi* + *Tushuntirish*).
  - **Imtihon rejimi (Sessiya):** Tasodifiy 20 / 25 / 30 / 50 ta savol, taymer, yakuniy ball va foiz hamda har bir savol uchun ochiladigan tahlil ro‘yxati.
  - **Xatolar ustida ishlash:** Oldin xato javob berilgan savollarni alohida takrorlash (to‘g‘ri topilganda ro‘yxatdan avtomatik chiqariladi).
- **Variantlarni aralashtirish (Shuffle):** Har safar A, B, C, D variantlarining matni tasodifiy tartibda chiqadi va to‘g‘riligi matn bo‘yicha tekshiriladi.
- **Mobile-first va qulaylik:** Tungi/kunduzgi rejim (Dark/Light mode), `localStorage` statistika, 1–85 savollar navigatsiya paneli va klaviatura boshqaruvi (`1`–`4`, `Enter`, `←`/`→`, `T`).

## Loyiha tuzilmasi

```text
.
├── index.html
├── style.css
├── app.js
└── rus_tili_85_test_qiyin.json
```
