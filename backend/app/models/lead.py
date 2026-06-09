from sqlalchemy import String, Text, Enum as SAEnum, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
import enum
from app.models.base import TimestampMixin
from app.core.database import Base


class LeadStatus(str, enum.Enum):
    NEW = "new"
    CONTACTED = "contacted"
    TRIAL = "trial"
    ENROLLED = "enrolled"
    REJECTED = "rejected"


class LeadSource(str, enum.Enum):
    INSTAGRAM = "instagram"
    TELEGRAM = "telegram"
    REFERRAL = "referral"
    WALK_IN = "walk_in"
    WEBSITE = "website"
    OTHER = "other"


class Lead(Base, TimestampMixin):
    __tablename__ = "leads"

    id: Mapped[int] = mapped_column(primary_key=True)
    full_name: Mapped[str] = mapped_column(String(100))
    phone: Mapped[str] = mapped_column(String(20))
    subject_id: Mapped[int | None] = mapped_column(ForeignKey("subjects.id"), nullable=True)
    status: Mapped[LeadStatus] = mapped_column(SAEnum(LeadStatus), default=LeadStatus.NEW)
    source: Mapped[LeadSource] = mapped_column(SAEnum(LeadSource), default=LeadSource.OTHER)
    note: Mapped[str | None] = mapped_column(Text, nullable=True)
    assigned_to: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)

    # Relationships
    subject: Mapped["Subject"] = relationship("Subject")
    assignee: Mapped["User"] = relationship("User", foreign_keys=[assigned_to])
