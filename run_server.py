import sys
import os

# UTF-8 stdout encodingni ta'minlaymiz
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

import uvicorn

# Backend yo'lini tizimga qo'shamiz
backend_dir = os.path.join(os.path.dirname(__file__), "backend")
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

if __name__ == "__main__":
    print("=" * 60)
    print("[*] SavdoHub - O'zbekiston Chakana Savdo Platformasi")
    print("=" * 60)
    print("[-] Mahalliy kompyuterda: http://localhost:8000 yoki http://127.0.0.1:8000")
    print("[-] Wi-Fi tarmog'idagi boshqa qurilmalar (telefon/planshet) uchun: http://192.168.100.194:8000")
    print("[-] API Swagger Hujjatlari: http://localhost:8000/docs")
    print("=" * 60)
    print("Serverni to'xtatish uchun CTRL + C tugmalarini bosing.\n")
    
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=False)
