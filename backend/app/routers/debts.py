from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
import uuid
from datetime import datetime
from app.models import DebtRecord, DebtRecordCreate, DebtPaymentRequest
from app.database import db

router = APIRouter(prefix="/api/debts", tags=["Qarz Daftari (Nasiya)"])

@router.get("", response_model=List[DebtRecord])
def get_debts(
    status: Optional[str] = Query(None, description="active, paid, overdue yoki barchasi"),
    search: Optional[str] = Query(None, description="Mijoz ismi yoki telefoni bo'yicha qidiruv")
):
    debts = db.get_debts()
    
    if status and status.lower() != "barchasi":
        debts = [d for d in debts if d.get("status", "").lower() == status.lower()]
        
    if search:
        s = search.lower().strip()
        debts = [
            d for d in debts 
            if s in d.get("customer_name", "").lower() 
            or s in d.get("customer_phone", "").lower()
        ]
        
    return debts

@router.post("", response_model=DebtRecord, status_code=201)
def create_debt(debt_in: DebtRecordCreate):
    new_debt = debt_in.model_dump()
    new_debt["id"] = f"debt_{uuid.uuid4().hex[:8]}"
    new_debt["remaining_debt"] = debt_in.total_debt
    new_debt["status"] = "active"
    new_debt["created_at"] = datetime.now().isoformat()
    new_debt["history"] = []
    
    return db.add_debt(new_debt)

@router.post("/{debt_id}/pay", response_model=DebtRecord)
def make_payment(debt_id: str, pay_req: DebtPaymentRequest):
    updated = db.pay_debt(
        debt_id=debt_id,
        amount=pay_req.amount,
        payment_type=pay_req.payment_type,
        note=pay_req.note
    )
    if not updated:
        raise HTTPException(status_code=404, detail="Qarz yozuvi topilmadi")
    return updated

@router.post("/{debt_id}/send-reminder")
def send_reminder(debt_id: str):
    debts = db.get_debts()
    debt = next((d for d in debts if d["id"] == debt_id), None)
    if not debt:
        raise HTTPException(status_code=404, detail="Qarz yozuvi topilmadi")
        
    message_uz = (
        f"Hurmatli {debt['customer_name']}! Sizning 'SavdoHub' do'konidan "
        f"{debt['remaining_debt']:,.0f} so'm nasiya qarzingiz mavjud. "
        f"To'lov muddati: {debt['due_date']}. Iltimos, o'z vaqtida to'lovni amalga oshiring. "
        f"To'lov uchun: Click/Payme orqali do'kon hisobiga o'tkazishingiz mumkin."
    )
    
    return {
        "success": True,
        "recipient": debt["customer_phone"],
        "customer_name": debt["customer_name"],
        "sent_message": message_uz,
        "channel": "SMS / Telegram Bot",
        "timestamp": datetime.now().isoformat()
    }
