from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
import uuid
from datetime import datetime
from app.models import Order, OrderCreate
from app.database import db

router = APIRouter(prefix="/api/orders", tags=["Buyurtmalar"])

@router.get("", response_model=List[Order])
def get_orders(
    status: Optional[str] = Query(None, description="Status bo'yicha saralash")
):
    orders = db.get_orders()
    if status and status.lower() != "barchasi":
        orders = [o for o in orders if o.get("order_status", "").lower() == status.lower()]
    return orders

@router.post("", response_model=Order, status_code=201)
def create_order(order_in: OrderCreate):
    total = sum(item.total for item in order_in.items)
    
    order_dict = order_in.model_dump()
    order_dict["id"] = f"ord_{uuid.uuid4().hex[:8]}"
    order_dict["order_number"] = f"UZ-{datetime.now().year}-{random_order_digits()}"
    order_dict["total_amount"] = total
    order_dict["payment_status"] = "paid" if order_in.payment_method in ["click", "payme", "uzum"] else "pending"
    order_dict["order_status"] = "new"
    order_dict["created_at"] = datetime.now().isoformat()
    
    return db.add_order(order_dict)

def random_order_digits():
    import random
    return f"{random.randint(1000, 9999)}"

@router.get("/{order_id}", response_model=Order)
def get_order(order_id: str):
    orders = db.get_orders()
    for o in orders:
        if o["id"] == order_id or o.get("order_number") == order_id:
            return o
    raise HTTPException(status_code=404, detail="Buyurtma topilmadi")

@router.patch("/{order_id}/status")
def update_status(order_id: str, status: str = Query(..., description="new, processing, shipped, delivered, cancelled")):
    updated = db.update_order_status(order_id, status)
    if not updated:
        raise HTTPException(status_code=404, detail="Buyurtma topilmadi")
    return {"message": "Buyurtma holati yangilandi", "order": updated}
