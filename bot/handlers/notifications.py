from aiogram import Router, Bot
from aiogram.types import Message
from typing import Optional
import httpx

router = Router()


async def send_payment_reminder(bot: Bot, chat_id: str, student_name: str, amount: float, month: str):
    """To'lov eslatmasi yuborish"""
    await bot.send_message(
        chat_id=chat_id,
        text=(
            f"💳 <b>To'lov eslatmasi</b>\n\n"
            f"O'quvchi: <b>{student_name}</b>\n"
            f"Oy: {month}\n"
            f"Miqdor: <b>{amount:,.0f} so'm</b>\n\n"
            "Iltimos, to'lovni amalga oshiring."
        ),
    )


async def send_absence_notice(bot: Bot, chat_id: str, student_name: str, date: str):
    """Davomat yo'qligi haqida xabar"""
    await bot.send_message(
        chat_id=chat_id,
        text=(
            f"⚠️ <b>Davomat haqida</b>\n\n"
            f"<b>{student_name}</b> bugun ({date}) darsga kelmadi.\n\n"
            "Agar sababli bo'lsa, administrator bilan bog'laning."
        ),
    )


async def send_grade_notice(bot: Bot, chat_id: str, student_name: str, score: int, subject: str):
    """Yangi baho haqida xabar"""
    emoji = "🟢" if score >= 80 else "🟡" if score >= 60 else "🔴"
    await bot.send_message(
        chat_id=chat_id,
        text=(
            f"{emoji} <b>Yangi baho</b>\n\n"
            f"O'quvchi: <b>{student_name}</b>\n"
            f"Fan: {subject}\n"
            f"Ball: <b>{score}/100</b>"
        ),
    )
