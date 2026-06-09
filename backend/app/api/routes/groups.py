from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import Optional
from app.core.database import get_db
from app.core.deps import get_current_user, RequireAdmin
from app.models.group import Group, GroupStatus, WeekDays
from app.models.user import User
from pydantic import BaseModel

router = APIRouter(prefix="/groups", tags=["Groups"])


class GroupCreate(BaseModel):
    name: str
    teacher_id: int
    subject_id: int
    price: float
    week_days: WeekDays = WeekDays.ODD
    room: Optional[str] = None
    max_students: int = 20


class GroupUpdate(BaseModel):
    name: Optional[str] = None
    teacher_id: Optional[int] = None
    price: Optional[float] = None
    week_days: Optional[WeekDays] = None
    room: Optional[str] = None
    max_students: Optional[int] = None
    status: Optional[GroupStatus] = None


@router.get("/")
async def list_groups(
    status: Optional[GroupStatus] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user),
):
    query = select(Group)
    if status:
        query = query.where(Group.status == status)
    total = await db.scalar(select(func.count()).select_from(query.subquery()))
    result = await db.execute(
        query.offset((page - 1) * page_size).limit(page_size).order_by(Group.name)
    )
    return {"total": total, "page": page, "page_size": page_size, "results": result.scalars().all()}


@router.post("/", status_code=201)
async def create_group(
    data: GroupCreate,
    db: AsyncSession = Depends(get_db),
    _: User = RequireAdmin,
):
    group = Group(**data.model_dump())
    db.add(group)
    await db.flush()
    return group


@router.get("/{group_id}")
async def get_group(
    group_id: int,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user),
):
    group = await db.get(Group, group_id)
    if not group:
        raise HTTPException(status_code=404, detail="Guruh topilmadi")
    return group


@router.patch("/{group_id}")
async def update_group(
    group_id: int,
    data: GroupUpdate,
    db: AsyncSession = Depends(get_db),
    _: User = RequireAdmin,
):
    group = await db.get(Group, group_id)
    if not group:
        raise HTTPException(status_code=404, detail="Guruh topilmadi")
    for field, value in data.model_dump(exclude_none=True).items():
        setattr(group, field, value)
    return group


@router.delete("/{group_id}", status_code=204)
async def delete_group(
    group_id: int,
    db: AsyncSession = Depends(get_db),
    _: User = RequireAdmin,
):
    group = await db.get(Group, group_id)
    if not group:
        raise HTTPException(status_code=404, detail="Guruh topilmadi")
    group.status = GroupStatus.COMPLETED
