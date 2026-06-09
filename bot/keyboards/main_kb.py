from aiogram.types import ReplyKeyboardMarkup, KeyboardButton


def get_main_keyboard() -> ReplyKeyboardMarkup:
    return ReplyKeyboardMarkup(
        keyboard=[
            [KeyboardButton(text="💳 To'lovlar"), KeyboardButton(text="📋 Davomat")],
            [KeyboardButton(text="📊 Baholar"), KeyboardButton(text="👤 Profil")],
            [KeyboardButton(text="📞 Bog'lanish")],
        ],
        resize_keyboard=True,
    )
