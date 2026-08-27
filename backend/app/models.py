from typing import List, Optional
from pydantic import BaseModel, Field
from datetime import datetime

# --- Mahsulot Modellari ---
class ProductBase(BaseModel):
    title: str = Field(..., example="Samarqand noni")
    category: str = Field(..., example="Oziq-ovqat")
    price: float = Field(..., example=8000.0) # Sotuv narxi (so'm)
    cost_price: float = Field(..., example=5500.0) # Tannarxi (so'm)
    stock: int = Field(..., example=50) # Ombor qoldig'i
    unit: str = Field(default="dona", example="dona / kg / litr")
    barcode: str = Field(default="", example="4780012345678")
    image_url: str = Field(default="", example="https://images.unsplash.com/photo-...")
    description: str = Field(default="", example="Katta tandir Samarqand noni")
    rating: float = Field(default=4.9, example=4.9)
    is_featured: bool = Field(default=False)
    discount_percent: int = Field(default=0, example=10)

class ProductCreate(ProductBase):
    pass

class ProductUpdate(BaseModel):
    title: Optional[str] = None
    category: Optional[str] = None
    price: Optional[float] = None
    cost_price: Optional[float] = None
    stock: Optional[int] = None
    unit: Optional[str] = None
    barcode: Optional[str] = None
    image_url: Optional[str] = None
    description: Optional[str] = None
    is_featured: Optional[bool] = None
    discount_percent: Optional[int] = None

class Product(ProductBase):
    id: str
    created_at: str

# --- Buyurtma Modellari (E-Commerce) ---
class OrderItem(BaseModel):
    product_id: str
    title: str
    price: float
    quantity: int
    total: float

class OrderCreate(BaseModel):
    customer_name: str
    customer_phone: str
    delivery_region: str
    delivery_address: str
    items: List[OrderItem]
    payment_method: str # click, payme, uzum, cash
    notes: Optional[str] = ""

class Order(BaseModel):
    id: str
    order_number: str
    customer_name: str
    customer_phone: str
    delivery_region: str
    delivery_address: str
    items: List[OrderItem]
    total_amount: float
    payment_method: str
    payment_status: str # paid, pending, failed
    order_status: str # new, processing, shipped, delivered, cancelled
    notes: Optional[str] = ""
    created_at: str

# --- Kassa / POS Savdo Modellari ---
class POSSaleItem(BaseModel):
    product_id: str
    title: str
    price: float
    cost_price: float
    quantity: int
    total: float

class POSSaleRequest(BaseModel):
    items: List[POSSaleItem]
    discount_amount: float = 0.0
    payment_type: str # naqd, karta_click, karta_payme, karta_uzum, qarz
    cashier_name: str = "Admin Kassir"
    customer_name: Optional[str] = None
    customer_phone: Optional[str] = None
    due_date: Optional[str] = None # Qarzga sotilganda to'lov muddati

class POSSaleReceipt(BaseModel):
    receipt_number: str
    timestamp: str
    items: List[POSSaleItem]
    subtotal: float
    discount_amount: float
    total_amount: float
    payment_type: str
    cashier_name: str
    customer_name: Optional[str] = None
    customer_phone: Optional[str] = None

# --- Qarz Daftari (Nasiya) Modellari ---
class DebtPaymentHistory(BaseModel):
    amount: float
    date: str
    payment_type: str # naqd, click, payme, uzum
    note: str = ""

class DebtRecordCreate(BaseModel):
    customer_name: str
    customer_phone: str
    total_debt: float
    due_date: str # YYYY-MM-DD
    items_summary: str
    notes: Optional[str] = ""

class DebtRecord(BaseModel):
    id: str
    customer_name: str
    customer_phone: str
    total_debt: float
    remaining_debt: float
    due_date: str
    items_summary: str
    notes: Optional[str] = ""
    status: str # active, paid, overdue
    created_at: str
    history: List[DebtPaymentHistory] = []

class DebtPaymentRequest(BaseModel):
    amount: float
    payment_type: str = "naqd"
    note: Optional[str] = "Qarz to'lovi"

# --- To'lov Simulyatori Modellari ---
class PaymentSimulateRequest(BaseModel):
    provider: str # click, payme, uzum
    phone_or_card: str
    amount: float
    order_id: Optional[str] = None

class PaymentSimulateResponse(BaseModel):
    success: bool
    transaction_id: str
    provider: str
    amount: float
    message: str
    timestamp: str
