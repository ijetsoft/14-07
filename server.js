require('dotenv').config();
const mongoose = require('mongoose');
const express = require('express');
const path = require('path');
const { Pool } = require('pg');
const User = require('./models/user'); // Импорт модели пользователя

const app = express();
const MONGODB_URI = process.env.MONGODB_URI
const PORT = process.env.PORT || 3000;

// Database pool
const pool = new Pool({
  connectionString: process.env.MONGODB_URI || 'mongodb://localhost:27017/app_db',
});

// Middleware
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

let mongoConnectionPromise = null;
// Ensure contacts table exists
async function connectToMongo() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI is not defined. Set the MONGODB_URI environment variable (for example in Vercel dashboard or in a local .env file).');
  }

  if (!mongoConnectionPromise) {
    mongoConnectionPromise = mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
  }

  return mongoConnectionPromise;
}
/* async function initDB() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS contacts (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);
    console.log('Database initialized');
  } catch (err) {
    console.error('DB init error (non-fatal):', err.message);
  }
} */

// Routes
/*app.get('/', async (req, res) => {
  try {
    await connectToMongo();
    // res.render('home', { title: 'Р вЂњР В»Р В°Р Р†Р Р…Р В°РЎРЏ' });
    //const users = await User.find();
    //const totalCount = await User.countDocuments({});
     res.json({
      ok: true,
      message: 'Express + MongoDB Atlas app is running',
      mongo: mongoose.connection.readyState === 1,
      //users,
      //totalCount
    });  
  } catch (error) {
    res.status(503).json({
      ok: false,
      message: 'MongoDB connection failed',
      error: error.message,
    });
  }
}); */

app.get('/', async (req, res) => {
  await connectToMongo();
  const users = await User.find();
  const totalCount = await User.countDocuments({});
   res.render('index', {
    title: 'Игорь Бутаковский — Fullstack Разработчик '+totalCount,
    totalCount: totalCount,
    currentYear: new Date().getFullYear(),
    success: req.query.success === '1',
    error: req.query.error === '1',
  }); 
});

app.get('/registration', async (req, res) => {
  await connectToMongo();
  /*const users = await User.find();
  const totalCount = await User.countDocuments({});*/
  res.render('registration', {
    title: 'Регистрация',
    success: req.query.success === '1',
    error: req.query.error === '1',
    //users: users,
    //totalCount: totalCount,
    currentYear: new Date().getFullYear(),
  });
});
app.post('/api/adduser', async (req, res) => {
  try {
    await connectToMongo();

    const { firstName, lastName, email } = req.body;
    if (!firstName || !lastName || !email) {
      return res.status(400).json({ ok: false, message: 'Заполните все поля формы' });
    }

    const newUser = new User({ firstName, lastName, email });
    await newUser.save();
    getlistuser(res);
    //res.status(201).json({ ok: true, message: 'Пользователь зарегистрирован', user: newUser });
    /* 
    const users = await User.find();
  const totalCount = await User.countDocuments({});
  const formatDate = (date) => {
      if (!(date instanceof Date)) {
        date = new Date(date);
      }
      const pad = (value) => String(value).padStart(2, '0');
      return `${date.getDate()}.${pad(date.getMonth() + 1)}.${pad(date.getFullYear())} 
              ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
   };
   const lst = users.map((user) => ({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      createdAt: user.createdAt ? formatDate(user.createdAt) : '',
    }));
   res.render('users', {
    title: 'Пользователи',
    users: lst,
    totalCount: totalCount,
    currentYear: new Date().getFullYear(),}); 
    */
  } catch (error) {
    console.error('Add user error:', error);

    if (error.code === 11000) {
      return res.status(409).json({ ok: false, message: 'Пользователь с таким email уже зарегистрирован' });
    }

    const validationMessages = [];
    if (error.errors) {
      Object.values(error.errors).forEach((err) => {
        if (err && err.message) validationMessages.push(err.message);
      });
    }

    res.status(400).json({
      ok: false,
      message: validationMessages.length ? validationMessages.join('. ') : error.message || 'Не удалось зарегистрировать пользователя',
    });
  }
});
// API endpoint for contact form
/*
app.post('/api/contact', async (req, res) => {
  const { firstName, lastName, email } = req.body;

  if (!firstName || !lastName || !email) {
    return res.status(400).json({ error: 'Все поля необходимы' });
  }

  try {
    res.json({ success: true,
      firstName: firstName, 
      lastName: lastName, 
      email: email
     });
  } catch (err) {
    console.error('Contact save error:', err.message);
    res.status(500).json({ error: 'Failed to save contact' });
  }
});
*/
app.get('/users', async (req, res) => {
  getlistuser(res);
  /*
  await connectToMongo();
  const users = await User.find();
  const totalCount = await User.countDocuments({});
  const formatDate = (date) => {
      if (!(date instanceof Date)) {
        date = new Date(date);
      }
      const pad = (value) => String(value).padStart(2, '0');
      return `${date.getDate()}.${pad(date.getMonth() + 1)}.${pad(date.getFullYear())} 
              ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
   };
   const lst = users.map((user) => ({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      createdAt: user.createdAt ? formatDate(user.createdAt) : '',
    }));
   res.render('users', {
    title: 'Пользователи',
    users: lst,
    totalCount: totalCount,
    currentYear: new Date().getFullYear(),}); 
    */
});


// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Contact form handler
app.post('/api/contact', async (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.redirect('/?error=1#contact');
  }

  try {
    await pool.query(
      'INSERT INTO contacts (name, email, message) VALUES ($1, $2, $3)',
      [name, email, message]
    );
    res.redirect('/?success=1#contact');
  } catch (err) {
    console.error('Contact save error:', err.message);
    res.redirect('/?error=1#contact');
  }
});

// Start server
connectToMongo().then(() => {
  app.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
  });
});
getlistuser = async function(res) {
 const users = await User.find();
  const totalCount = await User.countDocuments({});
  const formatDate = (date) => {
      if (!(date instanceof Date)) {
        date = new Date(date);
      }
      const pad = (value) => String(value).padStart(2, '0');
      return `${date.getDate()}.${pad(date.getMonth() + 1)}.${pad(date.getFullYear())} 
              ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
   };
   const lst = users.map((user) => ({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      createdAt: user.createdAt ? formatDate(user.createdAt) : '',
    }));
   res.render('users', {
    title: 'Пользователи',
    users: lst,
    totalCount: totalCount,
    currentYear: new Date().getFullYear(),});  
}