from fastapi import APIRouter
import uuid
from datetime import datetime
from app.models import PaymentSimulateRequest, PaymentSimulateResponse
from app.database import db

router = APIRouter(prefix="/api/payments", tags=["To'lov Tizimlari (Click, Payme, Uzum)"])

@router.post("/simulate", response_model=PaymentSimulateResponse)
def simulate_payment(req: PaymentSimulateRequest):
    provider_names = {
        "click": "Click Evolution",
        "payme": "Payme",
        "uzum": "Uzum Pay",
        "cash": "Naqd to'lov"
    }
    provider_name = provider_names.get(req.provider.lower(), req.provider.capitalize())
    tx_id = f"TX-{req.provider.upper()}-{uuid.uuid4().hex[:8].upper()}"
    timestamp = datetime.now().isoformat()
    
    # Ma'lumotlar bazasiga yozish
    db.record_payment({
        "transaction_id": tx_id,
        "provider": req.provider,
        "amount": req.amount,
        "phone_or_card": req.phone_or_card,
        "order_id": req.order_id,
        "timestamp": timestamp,
        "status": "success"
    })
    
    return PaymentSimulateResponse(
        success=True,
        transaction_id=tx_id,
        provider=provider_name,
        amount=req.amount,
        message=f"{provider_name} orqali {req.amount:,.0f} so'm muvaffaqiyatli to'landi.",
        timestamp=timestamp
    )
