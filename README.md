# SavdoHub — O'zbekiston Chakana Savdo va POS Ekotizimi 🛍️🇺🇿

**SavdoHub** — O'zbekiston bozori, savdo do'konlari, minimarketlar, supermarketlar va e-tijorat tadbirkorlari uchun maxsus ishlab chiqilgan zamonaviy chakana savdo boshqaruvi va onlayn do'kon platformasi.

---

## 🌟 Asosiy Imkoniyatlar (Key Features)

### 1. 🛍️ Mijozlar E-Do'koni (Online Marketplace)
- **O'zbekiston so'mi (UZS)** da barcha hisob-kitoblar va narxlar formati.
- **Kategoriyalar va Aqlli Qidiruv**: Tovar nomi, shtrix-kodi yoki toifasi bo'yicha tezkor topish.
- **To'lov Tizimlari**: Click Evolution, Payme, Uzum Pay va Naqd pul to'lov simulyatsiyasi.
- **Yetkazib berish**: O'zbekiston viloyatlari va Toshkent shahri bo'yicha yetkazib berish hisobi.
- **Buyurtma Holati**: Har bir buyurtma uchun unikal trek-raqam (`UZ-2026-XXXX`).

### 2. ⚡ Kassa va POS Terminal (Point of Sale)
- **Tezkor Kassir Paneli**: Mahsulotlarni shtrix-kod yoki qidiruv orqali kassa chekiga biriktirish.
- **Chegirmalar**: Savdo summasidan so'mda chegirma ayirish.
- **Kassa Cheki (Thermal Receipt)**: 80mm standart kassa printerlari uchun mo'ljallangan, do'kon rekvizitlari va QR-kodli chek generatsiyasi.
- **Nasiyaga Sotish**: To'g'ridan-to'g'ri kassadan Qarz Daftariga biriktirish.

### 3. 📖 Qarz Daftari (Nasiyalar Hisobi)
- O'zbekiston chakana savdosining eng muhim qismi — mijozlar nasiyalarini avtomatlashtirilgan boshqaruvi.
- Qolgan qarz, to'lov muddati va xarid qilingan tovarlar tarixi.
- Qarzni qisman yoki to'liq qabul qilish (Naqd, Click, Payme).
- **SMS / Telegram Eslatma**: Qarzdor mijozga to'lov eslatmasini yuborish.

### 4. 📦 Omborxona (Inventory Management)
- Qoldiq tovarlar va zaxira nazorati.
- Kam qolgan tovarlar bo'yicha avtomatik ogohlantirishlar.
- Yangi tovar qo'shish (tannarxi, sotuv narxi, birligi, shtrix-kod).

### 5. 📊 Savdo Analitikasi & Moliyaviy Ko'rsatkichlar
- Kunlik savdo tushumi, oylik aylanma va taxminiy sof foyda hisobi.
- **Chart.js** yordamida interaktiv 7-kunlik savdo dinamikasi va to'lov turlari taqsimoti grafiklari.

---

## 🛠️ Texnologiyalar (Tech Stack)

- **Backend**: Python 3.14 + FastAPI + Uvicorn + Pydantic
- **Frontend**: HTML5, Vanilla CSS3 (Glassmorphism design system), Vanilla JavaScript (Modular ES6+)
- **Grafiklar va Ikonkalar**: Chart.js, FontAwesome 6, Google Fonts (Plus Jakarta Sans)
- **Ma'lumotlar Bazasi**: Doimiy JSON / SQLite integratsiyalashgan xotira

---

## 🚀 Loyihani Ishga Tushirish (How to Run)

### 1-qadam: Kutubxonalarni o'rnatish
```bash
pip install -r backend/requirements.txt
```

### 2-qadam: Serverni ishga tushirish
Windows tizimida:
```bash
python run_server.py
```
yoki `start.bat` fayliga 2 marta bosing.

### 3-qadam: Brauzerda ochish
- **Asosiy Platforma**: [http://127.0.0.1:8000](http://127.0.0.1:8000)
- **API Swagger Hujjatlari**: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

---

## 🐙 Loyihani GitHubga Joylashtirish (GitHub Push Guide)

Loyihani o'zingizning GitHub akkauntingizga yuklash uchun quyidagi buyruqlarni bajaring:

```bash
# 1. Loyiha papkasiga kiring
cd savdohub

# 2. Git omborini boshlang
git init

# 3. Barcha fayllarni tayyorlang
git add .

# 4. Dastlabki commitni bajaring
git commit -m "Initial commit: SavdoHub retail startup platform"

# 5. Asosiy tarmoqni main qiling
git branch -M main

# 6. GitHub repozitoriyangizni ulang (USERNAME va REPO_NAME o'rniga o'zingiznikini qo'ying)
git remote add origin https://github.com/USERNAME/REPO_NAME.git

# 7. Kodlarni GitHubga yuklang
git push -u origin main
```

---

## 📂 Loyiha Tuzilishi (Project Structure)

```
savdohub/
├── backend/
│   ├── app/
│   │   ├── main.py             # FastAPI server va routerlar
│   │   ├── models.py           # Pydantic ma'lumot modellari
│   │   ├── database.py         # Doimiy baza boshqaruvi
│   │   ├── seed_data.py        # O'zbekiston chakana savdosi namunaviy tovarlari
│   │   └── routers/
│   │       ├── products.py     # Mahsulotlar API
│   │       ├── orders.py       # Buyurtmalar API
│   │       ├── pos.py          # Kassa savdosi va chek API
│   │       ├── debts.py        # Qarz daftari API
│   │       ├── payments.py     # Click/Payme/Uzum to'lov simulyatori
│   │       └── analytics.py    # Savdo statistikasi API
│   └── requirements.txt
├── frontend/
│   ├── index.html              # Asosiy veb-ilova
│   ├── css/
│   │   ├── style.css           # Glassmorphism dizayn tizimi
│   │   └── pos.css             # Kassa, qarz va analitika stillari
│   └── js/
│       ├── api.js              # REST API mijozi
│       ├── app.js              # Asosiy dastur mantiqi
│       ├── pos.js              # POS terminal va chek chop etish
│       ├── debts.js            # Qarz daftari boshqaruvi
│       ├── analytics.js        # Grafiklar va ko'rsatkichlar
│       └── payments.js         # To'lovlar oynasi
├── run_server.py               # Ishga tushirish skripti
├── start.bat                   # Windows batch ishga tushiruvchi
├── .gitignore                  # Git chetlatish fayli
└── README.md                   # Loyiha qo'llanmasi
```

---
Ishlab chiquvchi: **SavdoHub Team** © 2026
