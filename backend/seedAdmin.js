const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');

dotenv.config();

const seedAdmin = async () => {
  await connectDB();

  const adminEmail = 'admin@example.com';
  const existingAdmin = await User.findOne({ email: adminEmail });

  if (existingAdmin) {
    console.log('Admin account already exists.');
    process.exit();
  }

  const hashedPassword = await bcrypt.hash('Admin123!', 10);

  await User.create({
    name: 'Store Admin',
    email: adminEmail,
    password: hashedPassword,
    role: 'admin',
  });

  console.log('Admin user created: admin@example.com / Admin123!');
  process.exit();
};

seedAdmin();