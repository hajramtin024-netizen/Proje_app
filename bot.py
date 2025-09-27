# Telegram bot scaffold for receiving payment proofs
# pip install python-telegram-bot requests
import os, requests
from telegram import Update
from telegram.ext import Updater, CommandHandler, MessageHandler, Filters, CallbackContext

TOKEN = os.getenv('TG_BOT_TOKEN', '<PUT_YOUR_TOKEN_HERE>')
API_BASE = os.getenv('API_BASE', 'http://localhost:4000')

def start(update: Update, context: CallbackContext):
    update.message.reply_text('سلام! لطفا رسید واریز را ارسال کن (متن یا عکس).')

def handle_message(update: Update, context: CallbackContext):
    user = update.message.from_user
    text = update.message.text or '<media>'
    payload = {'userTelegramId': user.id, 'username': user.username, 'reference': text}
    try:
        requests.post(f'{API_BASE}/api/payments/request', json=payload, timeout=10)
        update.message.reply_text('درخواست ثبت شد؛ پس از بررسی ادمین فعال خواهد شد.')
    except Exception as e:
        update.message.reply_text('خطا در ارسال به سرور.')

def main():
    updater = Updater(TOKEN)
    dp = updater.dispatcher
    dp.add_handler(CommandHandler('start', start))
    dp.add_handler(MessageHandler(Filters.text | Filters.photo, handle_message))
    updater.start_polling()
    updater.idle()

if __name__ == '__main__':
    main()
