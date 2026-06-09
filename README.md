# CRM Leader

Ta'lim markazi uchun to'liq boshqaruv tizimi.

## Texnologiyalar

| Qatlam | Stack |
|---|---|
| Backend | FastAPI + PostgreSQL + SQLAlchemy |
| Frontend | Next.js 15 + TypeScript + Tailwind |
| Bot | Telegram (aiogram 3) |
| Deploy | Docker + Docker Compose |

## Tuzilma

```
crm-leader/
├── backend/      # FastAPI REST API
├── frontend/     # Next.js web panel
├── bot/          # Telegram bot
├── mobile/       # (kelajakda) React Native
└── docker-compose.yml
```

## Ishga tushirish

### 1. .env faylini tayyorlash
```bash
cp .env.example backend/.env
# backend/.env ni tahrirlang
```

### 2. Docker orqali (hammasi birgalikda)
```bash
docker-compose up -d
```

### 3. Migratsiyalar
```bash
cd backend
alembic upgrade head
```

## Local Development

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
# API docs: http://localhost:8000/docs
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# UI: http://localhost:3000
```

### Telegram Bot
```bash
cd bot
pip install -r requirements.txt
python main.py
```

## API Endpointlar

| Modul | Endpoint |
|---|---|
| Auth | `/api/v1/auth/` |
| Students | `/api/v1/students/` |
| Leads | `/api/v1/leads/` |
| Dashboard | `/api/v1/dashboard/` |
