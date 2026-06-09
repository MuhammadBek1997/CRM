from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import Optional, List
from datetime import date
from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.attendance import Attendance, AttendanceStatus
from app.models.user import User
from pydantic import BaseModel

router = APIRouter(prefix="/attendance", tags=["Attendance"])


class AttendanceCreate(BaseModel):
    student_id: int
    group_id: int
    date: str
    status: AttendanceStatus = AttendanceStatus.PRESENT


class BulkAttendance(BaseModel):
    group_id: int
    date: str
    records: List[AttendanceCreate]


@router.get("/")
async def list_attendance(
    date_filter: Optional[str] = Query(None, alias="date"),
    group_id: Optional[int] = Query(None),
    student_id: Optional[int] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user),
):
    query = select(Attendance)
    if date_filter:
        query = query.where(Attendance.date == date_filter)
    if group_id:
        query = query.where(Attendance.group_id == group_id)
    if student_id:
        query = query.where(Attendance.student_id == student_id)

    total = await db.scalar(select(func.count()).select_from(query.subquery()))
    result = await db.execute(
        query.offset((page - 1) * page_size).limit(page_size).order_by(Attendance.date.desc())
    )
    return {"total": total, "page": page, "page_size": page_size, "results": result.scalars().all()}


@router.post("/", status_code=201)
async def mark_attendance(
    data: AttendanceCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    record = Attendance(**data.model_dump(), marked_by=current_user.id)
    db.add(record)
    await db.flush()
    return record


@router.post("/bulk", status_code=201)
async def bulk_attendance(
    data: BulkAttendance,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    records = [
        Attendance(**r.model_dump(), marked_by=current_user.id)
        for r in data.records
    ]
    db.add_all(records)
    await db.flush()
    return {"created": len(records)}
