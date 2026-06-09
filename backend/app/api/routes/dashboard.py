from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from datetime import date
from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.models.student import Student, StudentStatus
from app.models.group import Group, GroupStatus
from app.models.payment import Payment, PaymentStatus
from app.models.lead import Lead, LeadStatus
from app.models.attendance import Attendance, AttendanceStatus

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/")
async def get_dashboard(
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user),
):
    today = date.today()

    # O'quvchilar soni
    total_students = await db.scalar(
        select(func.count(Student.id)).where(Student.status == StudentStatus.ACTIVE)
    )

    # Faol guruhlar
    active_groups = await db.scalar(
        select(func.count(Group.id)).where(Group.status == GroupStatus.ACTIVE)
    )

    # Bu oygi to'lovlar
    monthly_income = await db.scalar(
        select(func.coalesce(func.sum(Payment.amount), 0)).where(
            Payment.month == today.month,
            Payment.year == today.year,
            Payment.status == PaymentStatus.PAID,
        )
    )

    # Qarzdorlar
    debtors_count = await db.scalar(
        select(func.count(Payment.id)).where(
            Payment.month == today.month,
            Payment.year == today.year,
            Payment.status == PaymentStatus.UNPAID,
        )
    )

    # Yangi leadlar (bu hafta)
    new_leads = await db.scalar(
        select(func.count(Lead.id)).where(Lead.status == LeadStatus.NEW)
    )

    # Bugungi davomat foizi
    today_total = await db.scalar(
        select(func.count(Attendance.id)).where(Attendance.date == today)
    )
    today_present = await db.scalar(
        select(func.count(Attendance.id)).where(
            Attendance.date == today,
            Attendance.status == AttendanceStatus.PRESENT,
        )
    )
    attendance_rate = round((today_present / today_total * 100) if today_total else 0, 1)

    return {
        "total_students": total_students,
        "active_groups": active_groups,
        "monthly_income": float(monthly_income or 0),
        "debtors_count": debtors_count,
        "new_leads": new_leads,
        "attendance_rate": attendance_rate,
        "month": today.month,
        "year": today.year,
    }
