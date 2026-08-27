from datetime import datetime, timedelta
import random

INITIAL_PRODUCTS = [
    {
        "id": "prod_1",
        "title": "Samarqand Tandir Noni (Katta)",
        "category": "Oziq-ovqat",
        "price": 9000.0,
        "cost_price": 6000.0,
        "stock": 85,
        "unit": "dona",
        "barcode": "4780010010012",
        "image_url": "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80",
        "description": "An'anaviy usulda tayyorlangan, shirin sutli va kunjutli issiq Samarqand noni.",
        "rating": 4.95,
        "is_featured": True,
        "discount_percent": 0,
        "created_at": "2026-08-01T10:00:00"
    },
    {
        "id": "prod_2",
        "title": "Artel Grand Inverter Muzlatgich 320L",
        "category": "Maishiy texnika",
        "price": 4650000.0,
        "cost_price": 3900000.0,
        "stock": 14,
        "unit": "dona",
        "barcode": "4780010010029",
        "image_url": "https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=600&auto=format&fit=crop&q=80",
        "description": "A+++ energiya tejamkor, NoFrost sovutish tizimi va 3 yil kafolatga ega Artel muzlatgichi.",
        "rating": 4.88,
        "is_featured": True,
        "discount_percent": 8,
        "created_at": "2026-08-02T11:00:00"
    },
    {
        "id": "prod_3",
        "title": "Chorsu Quritilgan Yong'oq va Mayiz To'plami (1 kg)",
        "category": "Oziq-ovqat",
        "price": 120000.0,
        "cost_price": 85000.0,
        "stock": 42,
        "unit": "kg",
        "barcode": "4780010010036",
        "image_url": "https://images.unsplash.com/photo-1596560548464-f010549b84d7?w=600&auto=format&fit=crop&q=80",
        "description": "Tog' yong'oqlari, qora va sariq mayiz, bodom va quritilgan o'rik aralashmasi.",
        "rating": 4.92,
        "is_featured": True,
        "discount_percent": 5,
        "created_at": "2026-08-03T12:00:00"
    },
    {
        "id": "prod_4",
        "title": "Marmar Choynak va Piyola To'plami (Paxtagul)",
        "category": "Idish-tovoq",
        "price": 185000.0,
        "cost_price": 120000.0,
        "stock": 28,
        "unit": "to'plam",
        "barcode": "4780010010043",
        "image_url": "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=600&auto=format&fit=crop&q=80",
        "description": "Milliy paxta guli naqshlari bilan bezatilgan chinni choynak va 6 dona piyola.",
        "rating": 4.90,
        "is_featured": False,
        "discount_percent": 0,
        "created_at": "2026-08-04T13:00:00"
    },
    {
        "id": "prod_5",
        "title": "Erkaklar Uchun Milliy Chopon va Do'ppi",
        "category": "Kiyim-kechak",
        "price": 350000.0,
        "cost_price": 240000.0,
        "stock": 19,
        "unit": "to'plam",
        "barcode": "4780010010050",
        "image_url": "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600&auto=format&fit=crop&q=80",
        "description": "Ipakli zardo'zi naqshli sifatli chopon va Chust do'ppisi.",
        "rating": 4.85,
        "is_featured": True,
        "discount_percent": 12,
        "created_at": "2026-08-05T14:00:00"
    },
    {
        "id": "prod_6",
        "title": "O'zbekiston Tabiiy Paxta Yog'i 5L (Oltin Kalit)",
        "category": "Oziq-ovqat",
        "price": 88000.0,
        "cost_price": 68000.0,
        "stock": 65,
        "unit": "dona",
        "barcode": "4780010010067",
        "image_url": "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&auto=format&fit=crop&q=80",
        "description": "Palov va milliy taomlar uchun maxsus tozalangan tabiiy paxta moyi.",
        "rating": 4.78,
        "is_featured": False,
        "discount_percent": 0,
        "created_at": "2026-08-06T15:00:00"
    },
    {
        "id": "prod_7",
        "title": "Samsung Galaxy A55 5G (8/256GB)",
        "category": "Elektronika",
        "price": 4200000.0,
        "cost_price": 3650000.0,
        "stock": 11,
        "unit": "dona",
        "barcode": "4780010010074",
        "image_url": "https://images.unsplash.com/photo-1511707171634-5f897ff02560?w=600&auto=format&fit=crop&q=80",
        "description": "Super AMOLED 120Hz ekran, 50MP kamera, O'zbekiston bo'yicha rasmiy kafolat (IMEI ro'yxatdan o'tgan).",
        "rating": 4.96,
        "is_featured": True,
        "discount_percent": 6,
        "created_at": "2026-08-07T16:00:00"
    },
    {
        "id": "prod_8",
        "title": "Zomin Tog' Asali Tabiiy (1 kg shisha)",
        "category": "Oziq-ovqat",
        "price": 140000.0,
        "cost_price": 95000.0,
        "stock": 34,
        "unit": "dona",
        "barcode": "4780010010081",
        "image_url": "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=600&auto=format&fit=crop&q=80",
        "description": "Zomin tog'larining shifobaxsh giyohlaridan yig'ilgan 100% tabiiy toza asal.",
        "rating": 4.98,
        "is_featured": True,
        "discount_percent": 0,
        "created_at": "2026-08-08T17:00:00"
    },
    {
        "id": "prod_9",
        "title": "Artel Elektr Choynak 1.8L Inox",
        "category": "Maishiy texnika",
        "price": 195000.0,
        "cost_price": 135000.0,
        "stock": 5,
        "unit": "dona",
        "barcode": "4780010010098",
        "image_url": "https://images.unsplash.com/photo-1594213114663-dd9609f984c3?w=600&auto=format&fit=crop&q=80",
        "description": "Zanglamas po'lat korpus, tez qaynash funksiyasi va avtomatik o'chish himoyasi.",
        "rating": 4.75,
        "is_featured": False,
        "discount_percent": 10,
        "created_at": "2026-08-09T18:00:00"
    },
    {
        "id": "prod_10",
        "title": "Breeze Bolalar Paxta Paypoqlari To'plami (5 juft)",
        "category": "Kiyim-kechak",
        "price": 45000.0,
        "cost_price": 25000.0,
        "stock": 70,
        "unit": "to'plam",
        "barcode": "4780010010104",
        "image_url": "https://images.unsplash.com/photo-1586350977771-b3b0abd50c82?w=600&auto=format&fit=crop&q=80",
        "description": "100% O'zbekiston paxtasidan to'qilgan, nafas oluvchi yumshoq paypoqlar.",
        "rating": 4.82,
        "is_featured": False,
        "discount_percent": 0,
        "created_at": "2026-08-10T19:00:00"
    }
]

INITIAL_DEBTS = [
    {
        "id": "debt_1",
        "customer_name": "Rustam Akromov (Do'kon qo'shnisi)",
        "customer_phone": "+998 90 123 45 67",
        "total_debt": 450000.0,
        "remaining_debt": 250000.0,
        "due_date": "2026-09-05",
        "items_summary": "1x Paxta yog'i 5L, 2x Chorsu yong'oq, 4x Non",
        "notes": "Oylik tushganda Click orqali o'tkazadi",
        "status": "active",
        "created_at": "2026-08-20T14:30:00",
        "history": [
            {"amount": 200000.0, "date": "2026-08-25T11:00:00", "payment_type": "click", "note": "Bir qismini to'ladi"}
        ]
    },
    {
        "id": "debt_2",
        "customer_name": "Dilnoza Karimova",
        "customer_phone": "+998 93 987 65 43",
        "total_debt": 185000.0,
        "remaining_debt": 185000.0,
        "due_date": "2026-08-30",
        "items_summary": "1x Paxtagul Choynak to'plami",
        "notes": "Shanba kuni do'konga kelib naqd beradi",
        "status": "active",
        "created_at": "2026-08-22T17:15:00",
        "history": []
    },
    {
        "id": "debt_3",
        "customer_name": "Farhod Usmonov",
        "customer_phone": "+998 97 555 12 34",
        "total_debt": 1200000.0,
        "remaining_debt": 0.0,
        "due_date": "2026-08-26",
        "items_summary": "Artel Elektr Choynak + Oziq-ovqat savati",
        "notes": "To'liq to'langan (Payme)",
        "status": "paid",
        "created_at": "2026-08-15T09:40:00",
        "history": [
            {"amount": 1200000.0, "date": "2026-08-26T16:20:00", "payment_type": "payme", "note": "To'liq yopildi"}
        ]
    }
]

INITIAL_ORDERS = [
    {
        "id": "ord_101",
        "order_number": "UZ-2026-1001",
        "customer_name": "Jasur Bekmirzayev",
        "customer_phone": "+998 91 333 44 55",
        "delivery_region": "Toshkent shahri (Chilonzor)",
        "delivery_address": "Chilonzor 9-mavze, 24-uy, 15-xonadon",
        "items": [
            {"product_id": "prod_1", "title": "Samarqand Tandir Noni (Katta)", "price": 9000.0, "quantity": 4, "total": 36000.0},
            {"product_id": "prod_8", "title": "Zomin Tog' Asali Tabiiy (1 kg shisha)", "price": 140000.0, "quantity": 1, "total": 140000.0}
        ],
        "total_amount": 176000.0,
        "payment_method": "click",
        "payment_status": "paid",
        "order_status": "delivered",
        "notes": "Eshik oldida qoldiring",
        "created_at": "2026-08-25T11:20:00"
    },
    {
        "id": "ord_102",
        "order_number": "UZ-2026-1002",
        "customer_name": "Madina Rahimova",
        "customer_phone": "+998 90 777 88 99",
        "delivery_region": "Samarqand viloyati",
        "delivery_address": "Samarqand sh., Registon ko'chasi 42",
        "items": [
            {"product_id": "prod_5", "title": "Erkaklar Uchun Milliy Chopon va Do'ppi", "price": 308000.0, "quantity": 1, "total": 308000.0}
        ],
        "total_amount": 308000.0,
        "payment_method": "payme",
        "payment_status": "paid",
        "order_status": "shipped",
        "notes": "Sovg'a qutisida bo'lsin",
        "created_at": "2026-08-26T15:45:00"
    }
]

INITIAL_POS_SALES = [
    {
        "receipt_number": "POS-2026-8801",
        "timestamp": "2026-08-27T10:15:00",
        "items": [
            {"product_id": "prod_1", "title": "Samarqand Tandir Noni (Katta)", "price": 9000.0, "cost_price": 6000.0, "quantity": 2, "total": 18000.0},
            {"product_id": "prod_6", "title": "O'zbekiston Tabiiy Paxta Yog'i 5L", "price": 88000.0, "cost_price": 68000.0, "quantity": 1, "total": 88000.0}
        ],
        "subtotal": 106000.0,
        "discount_amount": 6000.0,
        "total_amount": 100000.0,
        "payment_type": "naqd",
        "cashier_name": "Anvar Kassir",
        "customer_name": "Aziz Qosimov",
        "customer_phone": "+998 90 111 22 33"
    },
    {
        "receipt_number": "POS-2026-8802",
        "timestamp": "2026-08-27T12:40:00",
        "items": [
            {"product_id": "prod_3", "title": "Chorsu Quritilgan Yong'oq va Mayiz To'plami", "price": 114000.0, "cost_price": 85000.0, "quantity": 1, "total": 114000.0}
        ],
        "subtotal": 114000.0,
        "discount_amount": 0.0,
        "total_amount": 114000.0,
        "payment_type": "karta_click",
        "cashier_name": "Anvar Kassir",
        "customer_name": "Shahnoza X.",
        "customer_phone": "+998 94 444 55 66"
    }
]
