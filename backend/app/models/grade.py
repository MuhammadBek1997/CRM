from sqlalchemy import SmallInteger, Date, Text, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import TimestampMixin
from app.core.database import Base


class Grade(Base, TimestampMixin):
    __tablename__ = "grades"

    id: Mapped[int] = mapped_column(primary_key=True)
    student_id: Mapped[int] = mapped_column(ForeignKey("students.id"))
    group_id: Mapped[int] = mapped_column(ForeignKey("groups.id"))
    score: Mapped[int] = mapped_column(SmallInteger)   # 1-100
    date: Mapped[str] = mapped_column(Date)
    note: Mapped[str | None] = mapped_column(Text, nullable=True)
    given_by: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)

    # Relationships
    student: Mapped["Student"] = relationship("Student", back_populates="grades")
    group: Mapped["Group"] = relationship("Group")
    teacher: Mapped["User"] = relationship("User", foreign_keys=[given_by])
