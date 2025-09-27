const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();
const app = express();
app.use(cors());
app.use(express.json());

// Simple models (in-memory small schemas for scaffold)
const { Schema, model } = require('mongoose');

const UserSchema = new Schema({
  phone: String,
  username: String,
  referralCode: String,
  invitedBy: String,
  invitesCount: { type: Number, default: 0 },
  premium: {
    active: { type: Boolean, default: false },
    type: String,
    expiresAt: Date
  },
  createdAt: { type: Date, default: Date.now }
});
const User = model('User', UserSchema);

const PaymentSchema = new Schema({
  userId: Schema.Types.ObjectId,
  amount: Number,
  method: String,
  status: { type: String, default: 'pending' },
  reference: String,
  createdAt: { type: Date, default: Date.now }
});
const Payment = model('Payment', PaymentSchema);

// Connect to Mongo
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/chatroom_scaffold')
  .then(()=>console.log('Mongo connected'))
  .catch(err=>console.error('Mongo error', err));

// Utilities
function genReferral(len=6){
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let s = '';
  for(let i=0;i<len;i++) s += chars[Math.floor(Math.random()*chars.length)];
  return s;
}
function calcExpiry(plan){
  const now = new Date();
  if(plan === '1month'){ now.setMonth(now.getMonth()+1); return now; }
  if(plan === '3month'){ now.setMonth(now.getMonth()+3); return now; }
  if(plan === '1year'){ now.setFullYear(now.getFullYear()+1); return now; }
  return now;
}

// Routes
app.post('/api/register', async (req, res) => {
  const { phone, username, referral } = req.body;
  if(!phone) return res.status(400).json({ error: 'phone required' });
  const user = new User({ phone, username, referralCode: genReferral(parseInt(process.env.REFERRAL_LENGTH||6)), invitedBy: referral||null });
  await user.save();
  if(referral){
    const inviter = await User.findOne({ referralCode: referral });
    if(inviter){
      inviter.invitesCount = (inviter.invitesCount||0) + 1;
      // reward when reaching thresholds
      if(inviter.invitesCount === 10){
        inviter.premium = { active:true, type:'1month', expiresAt: calcExpiry('1month') };
      }
      if(inviter.invitesCount === 20){
        inviter.premium = { active:true, type:'3month', expiresAt: calcExpiry('3month') };
      }
      await inviter.save();
    }
  }
  res.json({ ok:true, userId: user._id, referralCode: user.referralCode });
});

app.post('/api/payments/request', async (req, res) => {
  const { userId, amount, reference } = req.body;
  if(!userId) return res.status(400).json({ error: 'userId required' });
  const p = new Payment({ userId, amount, method: 'manual_transfer', reference });
  await p.save();
  // In production, notify admin (email/push)
  res.json({ ok:true, paymentId: p._id });
});

app.get('/api/admin/payments', async (req, res) => {
  const payments = await Payment.find().sort({ createdAt:-1 }).limit(100);
  res.json(payments);
});

app.post('/api/admin/payments/:id/approve', async (req, res) => {
  const id = req.params.id;
  const p = await Payment.findById(id);
  if(!p) return res.status(404).json({ error: 'not found' });
  p.status = 'approved';
  await p.save();
  // activate premium for user (for scaffold: 1year)
  const user = await User.findById(p.userId);
  if(user){
    user.premium = { active:true, type:'1year', expiresAt: calcExpiry('1year') };
    await user.save();
  }
  res.json({ ok:true });
});

app.get('/api/users/:id', async (req,res)=> {
  const u = await User.findById(req.params.id);
  if(!u) return res.status(404).json({ error:'not found' });
  res.json(u);
});

const port = process.env.PORT || 4000;
app.listen(port, ()=>console.log('Server listening on', port));
