import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/user.js';

dotenv.config();

const MONGO = process.env.MONGO_CONNECTION_STRING;
if (!MONGO) {
  console.error('MONGO_CONNECTION_STRING not defined in environment. Copy .env.example to .env and fill it.');
  process.exit(1);
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length < 3) {
    console.log('Usage: node scripts/createGuestUser.js "Full Name" "email@example.com" "password" [coins]');
    process.exit(1);
  }

  const [name, email, password, coinsArg] = args;
  const coins = coinsArg ? Number(coinsArg) : 1000;

  try {
    await mongoose.connect(MONGO, { useNewUrlParser: true, useUnifiedTopology: true });

    const existing = await User.findOne({ email });
    if (existing) {
      console.log(`User with email ${email} already exists. ID: ${existing._id}`);
      process.exit(0);
    }

    const hashed = bcrypt.hashSync(password, 8);
    const user = new User({ name, email, password: hashed, coins });
    const saved = await user.save();

    console.log('Guest user created successfully.');
    console.log('ID:', saved._id.toString());
    console.log('Email:', saved.email);
    process.exit(0);
  } catch (err) {
    console.error('Error creating guest user:', err);
    process.exit(1);
  }
}

main();
