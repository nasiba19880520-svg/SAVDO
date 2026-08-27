import json
import os
import threading
from typing import Dict, Any, List, Optional
from datetime import datetime
from app.seed_data import INITIAL_PRODUCTS, INITIAL_DEBTS, INITIAL_ORDERS, INITIAL_POS_SALES

DATA_FILE_PATH = os.path.join(os.path.dirname(__file__), "..", "data_store.json")
_lock = threading.Lock()

class Database:
    def __init__(self):
        self.data: Dict[str, Any] = {
            "products": [],
            "orders": [],
            "pos_sales": [],
            "debts": [],
            "payments": []
        }
        self.load()

    def load(self):
        with _lock:
            if os.path.exists(DATA_FILE_PATH):
                try:
                    with open(DATA_FILE_PATH, "r", encoding="utf-8") as f:
                        self.data = json.load(f)
                        return
                except Exception as e:
                    print(f"Ma'lumotlar bazasini o'qishda xatolik: {e}. Standart ma'lumotlar yuklanmoqda...")
            
            # Agar fayl mavjud bo'lmasa, dastlabki seed ma'lumotlarni yuklaymiz
            self.data = {
                "products": list(INITIAL_PRODUCTS),
                "orders": list(INITIAL_ORDERS),
                "pos_sales": list(INITIAL_POS_SALES),
                "debts": list(INITIAL_DEBTS),
                "payments": []
            }
            self._save_unlocked()

    def _save_unlocked(self):
        try:
            with open(DATA_FILE_PATH, "w", encoding="utf-8") as f:
                json.dump(self.data, f, ensure_ascii=False, indent=2)
        except Exception as e:
            print(f"Bazani saqlashda xatolik: {e}")

    def save(self):
        with _lock:
            self._save_unlocked()

    # --- Mahsulotlar (Products) ---
    def get_products(self) -> List[Dict[str, Any]]:
        with _lock:
            return list(self.data.get("products", []))

    def get_product_by_id(self, prod_id: str) -> Optional[Dict[str, Any]]:
        with _lock:
            for p in self.data.get("products", []):
                if p["id"] == prod_id:
                    return dict(p)
            return None

    def add_product(self, product_dict: Dict[str, Any]) -> Dict[str, Any]:
        with _lock:
            self.data.setdefault("products", []).append(product_dict)
            self._save_unlocked()
            return product_dict

    def update_product(self, prod_id: str, updates: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        with _lock:
            for i, p in enumerate(self.data.get("products", [])):
                if p["id"] == prod_id:
                    p.update({k: v for k, v in updates.items() if v is not None})
                    self.data["products"][i] = p
                    self._save_unlocked()
                    return dict(p)
            return None

    def delete_product(self, prod_id: str) -> bool:
        with _lock:
            initial_len = len(self.data.get("products", []))
            self.data["products"] = [p for p in self.data.get("products", []) if p["id"] != prod_id]
            if len(self.data["products"]) < initial_len:
                self._save_unlocked()
                return True
            return False

    # --- Buyurtmalar (Orders) ---
    def get_orders(self) -> List[Dict[str, Any]]:
        with _lock:
            return list(self.data.get("orders", []))

    def add_order(self, order_dict: Dict[str, Any]) -> Dict[str, Any]:
        with _lock:
            self.data.setdefault("orders", []).insert(0, order_dict)
            # Ombor qoldig'ini kamaytirish
            for item in order_dict.get("items", []):
                for p in self.data.get("products", []):
                    if p["id"] == item["product_id"]:
                        p["stock"] = max(0, p.get("stock", 0) - item["quantity"])
            self._save_unlocked()
            return order_dict

    def update_order_status(self, order_id: str, status: str) -> Optional[Dict[str, Any]]:
        with _lock:
            for ord in self.data.get("orders", []):
                if ord["id"] == order_id:
                    ord["order_status"] = status
                    self._save_unlocked()
                    return dict(ord)
            return None

    # --- POS Kassa Savdolari (POS Sales) ---
    def get_pos_sales(self) -> List[Dict[str, Any]]:
        with _lock:
            return list(self.data.get("pos_sales", []))

    def add_pos_sale(self, sale_dict: Dict[str, Any]) -> Dict[str, Any]:
        with _lock:
            self.data.setdefault("pos_sales", []).insert(0, sale_dict)
            # Ombor qoldig'ini kamaytirish
            for item in sale_dict.get("items", []):
                for p in self.data.get("products", []):
                    if p["id"] == item["product_id"]:
                        p["stock"] = max(0, p.get("stock", 0) - item["quantity"])
            self._save_unlocked()
            return sale_dict

    # --- Qarz Daftari (Debts) ---
    def get_debts(self) -> List[Dict[str, Any]]:
        with _lock:
            return list(self.data.get("debts", []))

    def add_debt(self, debt_dict: Dict[str, Any]) -> Dict[str, Any]:
        with _lock:
            self.data.setdefault("debts", []).insert(0, debt_dict)
            self._save_unlocked()
            return debt_dict

    def pay_debt(self, debt_id: str, amount: float, payment_type: str = "naqd", note: str = "") -> Optional[Dict[str, Any]]:
        with _lock:
            for debt in self.data.get("debts", []):
                if debt["id"] == debt_id:
                    debt["remaining_debt"] = max(0.0, debt.get("remaining_debt", 0.0) - amount)
                    if debt["remaining_debt"] == 0:
                        debt["status"] = "paid"
                    debt.setdefault("history", []).append({
                        "amount": amount,
                        "date": datetime.now().isoformat(),
                        "payment_type": payment_type,
                        "note": note
                    })
                    self._save_unlocked()
                    return dict(debt)
            return None

    # --- To'lovlar (Payments) ---
    def record_payment(self, payment_dict: Dict[str, Any]):
        with _lock:
            self.data.setdefault("payments", []).insert(0, payment_dict)
            self._save_unlocked()

db = Database()
