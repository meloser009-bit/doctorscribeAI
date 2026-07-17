import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import consultationRoutes from './routes/consultation.js';

// Load environment configurations from your new .env file
dotenv.config();

// Initialize the cloud database connection loop
connectDB();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// 🚀 FIXED PATH ALIGNMENT: Mounts routes to match the frontend fetch paths perfectly
app.use('/api', consultationRoutes);

// Visual sanity check for browser hits
app.get('/', (req, res) => {
  res.send("<h1 style='color:#10b981; font-family:sans-serif;'>🚀 ScribeAI Core Cluster Engine: ONLINE</h1>");
});

app.listen(PORT, () => {
  console.log(`🚀 Core Server processing data pools at http://localhost:${PORT}`);
});