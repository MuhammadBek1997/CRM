from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_
from typing import Optional
from app.core.database import get_db
from app.core.deps import get_current_user, RequireAdmin
from app.models.teacher import Teacher
from app.models.user import User
from pydantic import BaseModel

router = APIRouter(prefix="/teachers", tags=["Teachers"])


class TeacherCreate(BaseModel):
    full_name: str
    phone: str
    subject_id: Optional[int] = None
    salary_per_student: float = 0
    salary_percent: float = 0


class TeacherUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    subject_id: Optional[int] = None
    salary_per_student: Optional[float] = None
    salary_percent: Optional[float] = None


@router.get("/")
async def list_teachers(
    search: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user),
):
    query = select(Teacher)
    if search:
        query = query.where(
            or_(
                Teacher.full_name.ilike(f"%{search}%"),
                Teacher.phone.ilike(f"%{search}%"),
            )
        )
    total = await db.scalar(select(func.count()).select_from(query.subquery()))
    result = await db.execute(
        query.offset((page - 1) * page_size).limit(page_size).order_by(Teacher.full_name)
    )
    return {"total": total, "page": page, "page_size": page_size, "results": result.scalars().all()}


@router.post("/", status_code=201)
async def create_teacher(
    data: TeacherCreate,
    db: AsyncSession = Depends(get_db),
    _: User = RequireAdmin,
):
    existing = await db.scalar(select(Teacher).where(Teacher.phone == data.phone))
    if existing:
        raise HTTPException(status_code=400, detail="Bu raqamli o'qituvchi mavjud")
    teacher = Teacher(**data.model_dump())
    db.add(teacher)
    await db.flush()
    return teacher


@router.get("/{teacher_id}")
async def get_teacher(
    teacher_id: int,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user),
):
    teacher = await db.get(Teacher, teacher_id)
    if not teacher:
        raise HTTPException(status_code=404, detail="O'qituvchi topilmadi")
    return teacher


@router.patch("/{teacher_id}")
async def update_teacher(
    teacher_id: int,
    data: TeacherUpdate,
    db: AsyncSession = Depends(get_db),
    _: User = RequireAdmin,
):
    teacher = await db.get(Teacher, teacher_id)
    if not teacher:
        raise HTTPException(status_code=404, detail="O'qituvchi topilmadi")
    for field, value in data.model_dump(exclude_none=True).items():
        setattr(teacher, field, value)
    return teacher


@router.delete("/{teacher_id}", status_code=204)
async def delete_teacher(
    teacher_id: int,
    db: AsyncSession = Depends(get_db),
    _: User = RequireAdmin,
):
    teacher = await db.get(Teacher, teacher_id)
    if not teacher:
        raise HTTPException(status_code=404, detail="O'qituvchi topilmadi")
    await db.delete(teacher)
