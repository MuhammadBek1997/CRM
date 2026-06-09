from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_
from typing import Optional
from app.core.database import get_db
from app.core.deps import get_current_user, RequireAdmin
from app.models.student import Student, StudentStatus
from app.models.user import User
from pydantic import BaseModel

router = APIRouter(prefix="/students", tags=["Students"])


class StudentCreate(BaseModel):
    full_name: str
    phone: str
    parent_phone: Optional[str] = None
    birth_date: Optional[str] = None
    address: Optional[str] = None


class StudentUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    parent_phone: Optional[str] = None
    address: Optional[str] = None
    status: Optional[StudentStatus] = None


@router.get("/")
async def list_students(
    search: Optional[str] = Query(None),
    status: Optional[StudentStatus] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user),
):
    query = select(Student)
    if search:
        query = query.where(
            or_(
                Student.full_name.ilike(f"%{search}%"),
                Student.phone.ilike(f"%{search}%"),
            )
        )
    if status:
        query = query.where(Student.status == status)

    total = await db.scalar(select(func.count()).select_from(query.subquery()))
    students = await db.execute(
        query.offset((page - 1) * page_size).limit(page_size).order_by(Student.full_name)
    )
    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "results": students.scalars().all(),
    }


@router.post("/", status_code=201)
async def create_student(
    data: StudentCreate,
    db: AsyncSession = Depends(get_db),
    _: User = RequireAdmin,
):
    existing = await db.scalar(select(Student).where(Student.phone == data.phone))
    if existing:
        raise HTTPException(status_code=400, detail="Bu raqamli o'quvchi mavjud")

    student = Student(**data.model_dump())
    db.add(student)
    await db.flush()
    return student


@router.get("/{student_id}")
async def get_student(
    student_id: int,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user),
):
    student = await db.get(Student, student_id)
    if not student:
        raise HTTPException(status_code=404, detail="O'quvchi topilmadi")
    return student


@router.patch("/{student_id}")
async def update_student(
    student_id: int,
    data: StudentUpdate,
    db: AsyncSession = Depends(get_db),
    _: User = RequireAdmin,
):
    student = await db.get(Student, student_id)
    if not student:
        raise HTTPException(status_code=404, detail="O'quvchi topilmadi")

    for field, value in data.model_dump(exclude_none=True).items():
        setattr(student, field, value)
    return student


@router.delete("/{student_id}", status_code=204)
async def delete_student(
    student_id: int,
    db: AsyncSession = Depends(get_db),
    _: User = RequireAdmin,
):
    student = await db.get(Student, student_id)
    if not student:
        raise HTTPException(status_code=404, detail="O'quvchi topilmadi")
    # Soft delete
    student.status = StudentStatus.EXPELLED
