from sqlalchemy import Numeric, Integer, Enum as SAEnum, ForeignKey, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
import enum
from app.models.base import TimestampMixin
from app.core.database import Base


class PaymentStatus(str, enum.Enum):
    PAID = "paid"
    PARTIAL = "partial"
    UNPAID = "unpaid"


class PaymentMethod(str, enum.Enum):
    CASH = "cash"
    CARD = "card"
    TRANSFER = "transfer"


class Payment(Base, TimestampMixin):
    __tablename__ = "payments"

    id: Mapped[int] = mapped_column(primary_key=True)
    student_id: Mapped[int] = mapped_column(ForeignKey("students.id"))
    group_id: Mapped[int] = mapped_column(ForeignKey("groups.id"))
    amount: Mapped[float] = mapped_column(Numeric(12, 2))
    month: Mapped[int] = mapped_column(Integer)   # 1-12
    year: Mapped[int] = mapped_column(Integer)
    status: Mapped[PaymentStatus] = mapped_column(SAEnum(PaymentStatus), default=PaymentStatus.UNPAID)
    method: Mapped[PaymentMethod] = mapped_column(SAEnum(PaymentMethod), default=PaymentMethod.CASH)
    note: Mapped[str | None] = mapped_column(Text, nullable=True)
    received_by: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)

    # Relationships
    student: Mapped["Student"] = relationship("Student", back_populates="payments")
    group: Mapped["Group"] = relationship("Group")
    receiver: Mapped["User"] = relationship("User", foreign_keys=[received_by])
