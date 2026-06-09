from sqlalchemy import String, Numeric, Integer, Time, Enum as SAEnum, ForeignKey, Table, Column
from sqlalchemy.orm import Mapped, mapped_column, relationship
import enum
from app.models.base import TimestampMixin
from app.core.database import Base


class GroupStatus(str, enum.Enum):
    ACTIVE = "active"
    COMPLETED = "completed"
    PAUSED = "paused"


class WeekDays(str, enum.Enum):
    ODD = "odd"        # Du, Chor, Juma
    EVEN = "even"      # Se, Pay, Shan
    DAILY = "daily"


# Ko'p-ko'p munosabat: Group <-> Student
group_students = Table(
    "group_students",
    Base.metadata,
    Column("group_id", ForeignKey("groups.id"), primary_key=True),
    Column("student_id", ForeignKey("students.id"), primary_key=True),
)


class Group(Base, TimestampMixin):
    __tablename__ = "groups"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100))
    teacher_id: Mapped[int] = mapped_column(ForeignKey("teachers.id"))
    subject_id: Mapped[int] = mapped_column(ForeignKey("subjects.id"))
    price: Mapped[float] = mapped_column(Numeric(12, 2))
    start_time: Mapped[str | None] = mapped_column(Time, nullable=True)
    week_days: Mapped[WeekDays] = mapped_column(SAEnum(WeekDays), default=WeekDays.ODD)
    room: Mapped[str | None] = mapped_column(String(50), nullable=True)
    max_students: Mapped[int] = mapped_column(Integer, default=20)
    status: Mapped[GroupStatus] = mapped_column(SAEnum(GroupStatus), default=GroupStatus.ACTIVE)

    # Relationships
    teacher: Mapped["Teacher"] = relationship("Teacher", back_populates="groups")
    subject: Mapped["Subject"] = relationship("Subject")
    students: Mapped[list["Student"]] = relationship("Student", secondary=group_students)
    attendances: Mapped[list["Attendance"]] = relationship("Attendance", back_populates="group")
