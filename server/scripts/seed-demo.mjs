// Seeds realistic demo accounts, a pending exchange request, and a short chat
// so the app is immediately explorable. Safe to re-run: replaces only demo_* data.
// Run from server/: npm run seed
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from '../src/models/userModel.js';
import Exchange from '../src/models/exchangeModel.js';
import Message from '../src/models/messageModel.js';

dotenv.config({ path: new URL('../../.env', import.meta.url) });

const PASSWORD = 'demo1234';
const DEMO_EMAIL_RE = /^demo_.*@example\.com$/;

const demoUsers = [
  {
    name: 'Alice Rao',
    email: 'demo_alice@example.com',
    headline: 'Python backend developer',
    bio: 'I build APIs with Python and FastAPI. I would love to learn design fundamentals from someone experienced.',
    location: 'Hyderabad, India',
    availability: 'Weekends',
    skillsOffered: [{ name: 'Python', level: 'Advanced' }, { name: 'SQL', level: 'Intermediate' }],
    skillsWanted: [{ name: 'UI/UX Design', level: 'Intermediate' }],
  },
  {
    name: 'Bob Sharma',
    email: 'demo_bob@example.com',
    headline: 'Product designer',
    bio: 'Design systems, wireframes, and Figma. Looking to pick up practical programming skills.',
    location: 'Pune, India',
    availability: 'Weekends',
    skillsOffered: [{ name: 'UI/UX Design', level: 'Expert' }, { name: 'Figma', level: 'Advanced' }],
    skillsWanted: [{ name: 'Python', level: 'Beginner' }],
  },
  {
    name: 'Carol Menon',
    email: 'demo_carol@example.com',
    headline: 'Frontend engineer learning backend',
    bio: 'React and CSS are my comfort zone; I want to understand databases and server-side architecture.',
    location: 'Bengaluru, India',
    availability: 'Evenings',
    skillsOffered: [{ name: 'React', level: 'Advanced' }, { name: 'CSS', level: 'Expert' }],
    skillsWanted: [{ name: 'Python', level: 'Intermediate' }, { name: 'SQL', level: 'Beginner' }],
  },
  {
    name: 'Dave Nair',
    email: 'demo_dave@example.com',
    headline: 'Data analyst exploring web development',
    bio: 'I work with spreadsheets, Python, and dashboards. Keen to build my first React app.',
    location: 'Chennai, India',
    availability: 'Weekdays',
    skillsOffered: [{ name: 'Data Analysis', level: 'Advanced' }, { name: 'Excel', level: 'Expert' }],
    skillsWanted: [{ name: 'React', level: 'Beginner' }],
  },
];

try {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB:', process.env.MONGODB_URI);

  // Remove previous demo data only — never touch real user accounts.
  const existing = await User.find({ email: DEMO_EMAIL_RE }, { _id: 1 });
  const ids = existing.map((u) => u._id);
  if (ids.length > 0) {
    await Exchange.deleteMany({ $or: [{ sender: { $in: ids } }, { receiver: { $in: ids } }] });
    await Message.deleteMany({ $or: [{ sender: { $in: ids } }, { receiver: { $in: ids } }] });
    await User.deleteMany({ _id: { $in: ids } });
  }

  const hashed = await bcrypt.hash(PASSWORD, 10);
  const created = await User.insertMany(
    demoUsers.map((user) => ({ ...user, password: hashed }))
  );
  const byEmail = Object.fromEntries(created.map((u) => [u.email, u]));

  await Exchange.create({
    sender: byEmail['demo_alice@example.com']._id,
    receiver: byEmail['demo_bob@example.com']._id,
    skillOffered: 'Python',
    skillWanted: 'UI/UX Design',
    message: 'Hi Bob! Happy to swap Python lessons for Figma basics this weekend.',
    status: 'pending',
  });

  await Message.insertMany([
    {
      sender: byEmail['demo_bob@example.com']._id,
      receiver: byEmail['demo_alice@example.com']._id,
      body: 'Hi Alice! That sounds great — are you free on Saturday afternoon?',
    },
    {
      sender: byEmail['demo_alice@example.com']._id,
      receiver: byEmail['demo_bob@example.com']._id,
      body: 'Saturday 3 PM works well for me. Should we start with Figma components?',
    },
  ]);

  console.log(`Seeded ${created.length} demo accounts, 1 pending request, and 2 messages.`);
  console.log('Password for all demo accounts:', PASSWORD);
  demoUsers.forEach((u) => console.log(`  - ${u.email}  (${u.name})`));
} finally {
  await mongoose.disconnect();
}
