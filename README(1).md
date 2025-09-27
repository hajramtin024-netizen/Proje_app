Backend (Node.js) - scaffold
---------------------------
1. Copy .env.example to .env and set MONGO_URI.
2. npm install
3. npm run dev
APIs:
- POST /api/register { phone, username, referral }
- POST /api/payments/request { userId, amount, reference }
- GET /api/admin/payments
- POST /api/admin/payments/:id/approve
