#!/usr/bin/env node
import 'dotenv/config';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import mongoose from 'mongoose';
import connectDB from '../src/config/database.js';
import Admin from '../src/models/Admin.js';

const rl = readline.createInterface({ input, output });

const ask = async (question, opts = {}) => {
  const answer = await rl.question(question);
  if (opts.required && !answer.trim()) {
    console.log('Value is required.');
    return ask(question, opts);
  }
  return answer.trim();
};

try {
  await connectDB();

  console.log('SeaMoneeCredit Admin Creator');
  const name = await ask('Name: ', { required: true });
  const username = (await ask('Username (will be stored lowercase): ', { required: true })).toLowerCase();
  const email = (await ask('Email: ', { required: true })).toLowerCase();
  const password = await ask('Password (min 8 chars): ', { required: true });
  if (password.length < 8) {
    throw new Error('Password must be at least 8 characters long.');
  }
  const roleInput = (await ask('Role (super-admin/admin/editor) [admin]: ')).trim().toLowerCase();
  const role = ['super-admin', 'admin', 'editor'].includes(roleInput) ? roleInput : 'admin';

  const existing = await Admin.findOne({ $or: [{ username }, { email }] });
  if (existing) {
    throw new Error('Admin with this username or email already exists.');
  }

  const admin = await Admin.create({
    name,
    username,
    email,
    password,
    role,
  });

  console.log('✅ Admin created successfully:');
  console.log(` - id: ${admin._id}`);
  console.log(` - username: ${admin.username}`);
  console.log(` - email: ${admin.email}`);
  console.log(` - role: ${admin.role}`);
} catch (error) {
  console.error('❌ Failed to create admin:', error.message || error);
  process.exitCode = 1;
} finally {
  await mongoose.connection.close().catch(() => {});
  rl.close();
}
