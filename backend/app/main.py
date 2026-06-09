from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.routes import auth, students, leads, dashboard, teachers, groups, payments, attendance

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routelar
app.include_router(auth.router,       prefix="/api/v1")
app.include_router(students.router,   prefix="/api/v1")
app.include_router(teachers.router,   prefix="/api/v1")
app.include_router(groups.router,     prefix="/api/v1")
app.include_router(payments.router,   prefix="/api/v1")
app.include_router(attendance.router, prefix="/api/v1")
app.include_router(leads.router,      prefix="/api/v1")
app.include_router(dashboard.router,  prefix="/api/v1")


@app.get("/")
async def root():
    return {"name": settings.APP_NAME, "version": settings.APP_VERSION, "docs": "/docs"}


@app.get("/health")
async def health():
    return {"status": "ok"}
