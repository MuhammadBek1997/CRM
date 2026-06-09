from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import Optional
from datetime import date
from app.core.database import get_db
from app.core.deps import get_current_user, RequireAdmin
from app.models.payment import Payment, PaymentStatus, PaymentMethod
from app.models.user import User
from pydantic import BaseModel

router = APIRouter(prefix="/payments", tags=["Payments"])


class PaymentCreate(BaseModel):
    student_id: int
    group_id: int
    amount: float
    month: int
    year: int
    method: PaymentMethod = PaymentMethod.CASH
    note: Optional[str] = None


@router.get("/")
async def list_payments(
    month: Optional[int] = Query(None),
    year: Optional[int] = Query(None),
    status: Optional[PaymentStatus] = Query(None),
    student_id: Optional[int] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user),
):
    today = date.today()
    query = select(Payment).where(
        Payment.month == (month or today.month),
        Payment.year  == (year  or today.year),
    )
    if status:
        query = query.where(Payment.status == status)
    if student_id:
        query = query.where(Payment.student_id == student_id)

    total = await db.scalar(select(func.count()).select_from(query.subquery()))
    result = await db.execute(
        query.offset((page - 1) * page_size).limit(page_size).order_by(Payment.created_at.desc())
    )
    return {"total": total, "page": page, "page_size": page_size, "results": result.scalars().all()}


@router.post("/", status_code=201)
async def create_payment(
    data: PaymentCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    payment = Payment(**data.model_dump(), status=PaymentStatus.PAID, received_by=current_user.id)
    db.add(payment)
    await db.flush()
    return payment


@router.get("/debtors")
async def get_debtors(
    month: Optional[int] = Query(None),
    year:  Optional[int] = Query(None),
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user),
):
    today = date.today()
    result = await db.execute(
        select(Payment).where(
            Payment.month == (month or today.month),
            Payment.year  == (year  or today.year),
            Payment.status == PaymentStatus.UNPAID,
        )
    )
    return result.scalars().all()


@router.patch("/{payment_id}")
async def update_payment(
    payment_id: int,
    status: PaymentStatus,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user),
):
    payment = await db.get(Payment, payment_id)
    if not payment:
        raise HTTPException(status_code=404, detail="To'lov topilmadi")
    payment.status = status
    return payment
