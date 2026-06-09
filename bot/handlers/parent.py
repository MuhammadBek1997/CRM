from aiogram import Router, F
from aiogram.types import Message
from aiogram.filters import Command
import httpx
import os

router = Router()

API_URL = os.getenv("API_URL", "http://localhost:8000/api/v1")


async def get_api(endpoint: str, token: str):
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"{API_URL}/{endpoint}",
            headers={"Authorization": f"Bearer {token}"},
        )
        return response.json() if response.status_code == 200 else None


@router.message(Command("payments"))
async def cmd_payments(message: Message):
    # TODO: foydalanuvchi tokenini saqlash kerak (middleware orqali)
    await message.answer(
        "💳 <b>To'lov holati</b>\n\n"
        "Bu funksiya tez orada ishga tushadi.\n"
        "Admin bilan bog'laning: /help"
    )


@router.message(Command("attendance"))
async def cmd_attendance(message: Message):
    await message.answer(
        "📋 <b>Davomat</b>\n\n"
        "Bu funksiya tez orada ishga tushadi."
    )


@router.message(Command("grades"))
async def cmd_grades(message: Message):
    await message.answer(
        "📊 <b>Baholar</b>\n\n"
        "Bu funksiya tez orada ishga tushadi."
    )
