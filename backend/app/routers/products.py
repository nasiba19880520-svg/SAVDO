from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
import uuid
from datetime import datetime
from app.models import Product, ProductCreate, ProductUpdate
from app.database import db

router = APIRouter(prefix="/api/products", tags=["Mahsulotlar"])

@router.get("", response_model=List[Product])
def get_products(
    category: Optional[str] = Query(None, description="Kategoriya bo'yicha saralash"),
    search: Optional[str] = Query(None, description="Nom yoki shtrix-kod bo'yicha qidiruv"),
    featured_only: Optional[bool] = Query(False, description="Faqat tavsiya etilgan tovarlar")
):
    products = db.get_products()
    
    if category and category.lower() != "barchasi":
        products = [p for p in products if p.get("category", "").lower() == category.lower()]
        
    if search:
        s = search.lower().strip()
        products = [
            p for p in products 
            if s in p.get("title", "").lower() 
            or s in p.get("barcode", "").lower() 
            or s in p.get("category", "").lower()
        ]
        
    if featured_only:
        products = [p for p in products if p.get("is_featured")]
        
    return products

@router.get("/categories")
def get_categories():
    products = db.get_products()
    categories = sorted(list(set(p.get("category", "Boshqa") for p in products if p.get("category"))))
    return ["Barchasi"] + categories

@router.get("/{product_id}", response_model=Product)
def get_product(product_id: str):
    product = db.get_product_by_id(product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Mahsulot topilmadi")
    return product

@router.post("", response_model=Product, status_code=201)
def create_product(prod_in: ProductCreate):
    new_prod = prod_in.model_dump()
    new_prod["id"] = f"prod_{uuid.uuid4().hex[:8]}"
    new_prod["created_at"] = datetime.now().isoformat()
    return db.add_product(new_prod)

@router.put("/{product_id}", response_model=Product)
def update_product(product_id: str, prod_in: ProductUpdate):
    updated = db.update_product(product_id, prod_in.model_dump(exclude_unset=True))
    if not updated:
        raise HTTPException(status_code=404, detail="Mahsulot topilmadi")
    return updated

@router.delete("/{product_id}")
def delete_product(product_id: str):
    success = db.delete_product(product_id)
    if not success:
        raise HTTPException(status_code=404, detail="Mahsulot topilmadi")
    return {"message": "Mahsulot muvaffaqiyatli o'chirildi", "id": product_id}
