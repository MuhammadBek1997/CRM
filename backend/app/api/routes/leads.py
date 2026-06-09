from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import Optional
from app.core.database import get_db
from app.core.deps import get_current_user, RequireAdmin
from app.models.lead import Lead, LeadStatus, LeadSource
from app.models.user import User
from pydantic import BaseModel

router = APIRouter(prefix="/leads", tags=["Leads"])


class LeadCreate(BaseModel):
    full_name: str
    phone: str
    subject_id: Optional[int] = None
    source: LeadSource = LeadSource.OTHER
    note: Optional[str] = None
    assigned_to: Optional[int] = None


class LeadUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    subject_id: Optional[int] = None
    status: Optional[LeadStatus] = None
    source: Optional[LeadSource] = None
    note: Optional[str] = None
    assigned_to: Optional[int] = None


@router.get("/")
async def list_leads(
    status: Optional[LeadStatus] = Query(None),
    source: Optional[LeadSource] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user),
):
    query = select(Lead)
    if status:
        query = query.where(Lead.status == status)
    if source:
        query = query.where(Lead.source == source)

    total = await db.scalar(select(func.count()).select_from(query.subquery()))
    leads = await db.execute(
        query.offset((page - 1) * page_size).limit(page_size).order_by(Lead.created_at.desc())
    )
    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "results": leads.scalars().all(),
    }


@router.get("/stats")
async def leads_stats(
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user),
):
    stats = {}
    for status in LeadStatus:
        count = await db.scalar(select(func.count(Lead.id)).where(Lead.status == status))
        stats[status.value] = count
    return stats


@router.post("/", status_code=201)
async def create_lead(
    data: LeadCreate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user),
):
    lead = Lead(**data.model_dump())
    db.add(lead)
    await db.flush()
    return lead


@router.get("/{lead_id}")
async def get_lead(
    lead_id: int,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user),
):
    lead = await db.get(Lead, lead_id)
    if not lead:
        raise HTTPException(status_code=404, detail="Lead topilmadi")
    return lead


@router.patch("/{lead_id}")
async def update_lead(
    lead_id: int,
    data: LeadUpdate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user),
):
    lead = await db.get(Lead, lead_id)
    if not lead:
        raise HTTPException(status_code=404, detail="Lead topilmadi")
    for field, value in data.model_dump(exclude_none=True).items():
        setattr(lead, field, value)
    return lead


@router.delete("/{lead_id}", status_code=204)
async def delete_lead(
    lead_id: int,
    db: AsyncSession = Depends(get_db),
    _: User = RequireAdmin,
):
    lead = await db.get(Lead, lead_id)
    if not lead:
        raise HTTPException(status_code=404, detail="Lead topilmadi")
    await db.delete(lead)
