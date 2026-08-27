from fastapi import APIRouter, HTTPException
from typing import List, Optional
import uuid
from datetime import datetime
from app.models import POSSaleRequest, POSSaleReceipt
from app.database import db

router = APIRouter(prefix="/api/pos", tags=["Kassa va POS"])

@router.get("/sales")
def get_pos_sales():
    return db.get_pos_sales()

@router.post("/checkout", response_model=POSSaleReceipt)
def pos_checkout(sale_req: POSSaleRequest):
    if not sale_req.items:
        raise HTTPException(status_code=400, detail="Savatchada mahsulotlar yo'q")

    subtotal = sum(item.total for item in sale_req.items)
    total = max(0.0, subtotal - sale_req.discount_amount)
    
    receipt_num = f"POS-{datetime.now().strftime('%Y%m%d')}-{uuid.uuid4().hex[:4].upper()}"
    timestamp = datetime.now().isoformat()
    
    sale_record = {
        "receipt_number": receipt_num,
        "timestamp": timestamp,
        "items": [item.model_dump() for item in sale_req.items],
        "subtotal": subtotal,
        "discount_amount": sale_req.discount_amount,
        "total_amount": total,
        "payment_type": sale_req.payment_type,
        "cashier_name": sale_req.cashier_name,
        "customer_name": sale_req.customer_name,
        "customer_phone": sale_req.customer_phone
    }
    
    # Kassa sotuvini saqlash
    db.add_pos_sale(sale_record)
    
    # Agar qarzga sotilgan bo'lsa, Qarz Daftariga avtomatik yozish
    if sale_req.payment_type == "qarz":
        cust_name = sale_req.customer_name or "Noma'lum mijoz (Kassa)"
        cust_phone = sale_req.customer_phone or "+998 -- --- -- --"
        items_summary = ", ".join(f"{it.quantity}x {it.title}" for it in sale_req.items)
        due_date = sale_req.due_date or (datetime.now().date()).isoformat()
        
        debt_record = {
            "id": f"debt_{uuid.uuid4().hex[:8]}",
            "customer_name": cust_name,
            "customer_phone": cust_phone,
            "total_debt": total,
            "remaining_debt": total,
            "due_date": due_date,
            "items_summary": items_summary,
            "notes": f"Kassadan qarzga berildi (Chek: {receipt_num})",
            "status": "active",
            "created_at": timestamp,
            "history": []
        }
        db.add_debt(debt_record)
        
    return sale_record
