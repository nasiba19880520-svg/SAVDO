import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

from app.routers import products, orders, pos, debts, payments, analytics

app = FastAPI(
    title="SavdoHub API",
    description="O'zbekiston chakana savdo, e-tijorat, POS kassa va Qarz daftari boshqaruv platformasi",
    version="1.0.0"
)

# CORS sozlamalari
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# API routerlarini ulash
app.include_router(products.router)
app.include_router(orders.router)
app.include_router(pos.router)
app.include_router(debts.router)
app.include_router(payments.router)
app.include_router(analytics.router)

# Frontend statik fayllari yo'li
FRONTEND_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "frontend"))

if os.path.exists(FRONTEND_DIR):
    app.mount("/static", StaticFiles(directory=FRONTEND_DIR), name="static")

@app.get("/")
def serve_index():
    index_file = os.path.join(FRONTEND_DIR, "index.html")
    if os.path.exists(index_file):
        return FileResponse(index_file)
    return {"message": "SavdoHub API ishlab turibdi. Swagger hujjatlari: /docs"}

@app.get("/health")
def health_check():
    return {
        "status": "online",
        "service": "SavdoHub Core API",
        "region": "Uzbekistan",
        "currency": "UZS"
    }
