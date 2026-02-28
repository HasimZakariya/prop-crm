# PropCRM

CRM system for proprietary trading firms. Manage traders, challenges, payouts, KYC and support.

## Stack

**Frontend:** React + TypeScript + Vite + TailwindCSS
**Backend:** Python FastAPI + SQLAlchemy + SQLite/PostgreSQL

## Features

- Dashboard with trading statistics
- Client management (KYC, accounts, phases)
- Challenge tracking and evaluation
- Payout processing
- Team management with roles
- Inbox / support queue
- Analytics and funnel visualization

## Setup

### Frontend
```bash
npm install
npm run dev
```

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## Project structure

```
├── src/                    # React frontend
│   ├── pages/              # page components
│   ├── components/         # reusable UI
│   ├── services/           # API calls
│   ├── store/              # state management
│   └── types/              # TypeScript types
├── backend/
│   └── app/
│       ├── api/            # FastAPI routes
│       ├── models/         # SQLAlchemy models
│       ├── schemas/        # Pydantic schemas
│       ├── services/       # business logic
│       └── core/           # config, auth, db
└── index.html
```
