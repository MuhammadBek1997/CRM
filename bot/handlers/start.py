from aiogram import Router, F
from aiogram.types import Message
from aiogram.filters import CommandStart, Command
from keyboards.main_kb import get_main_keyboard

router = Router()


@router.message(CommandStart())
async def cmd_start(message: Message):
    await message.answer(
        f"Salom, <b>{message.from_user.full_name}</b>! 👋\n\n"
        "CRM Leader botiga xush kelibsiz.\n"
        "Telefon raqamingizni yuboring (ro'yxatdan o'tish uchun):",
        reply_markup=get_main_keyboard(),
    )


@router.message(Command("help"))
async def cmd_help(message: Message):
    await message.answer(
        "<b>Mavjud buyruqlar:</b>\n\n"
        "/start — Boshlash\n"
        "/profile — Mening ma'lumotlarim\n"
        "/payments — To'lov holati\n"
        "/attendance — Davomat\n"
        "/grades — Baholar\n"
        "/help — Yordam"
    )
