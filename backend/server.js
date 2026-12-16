import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import connectDB from './config/db.js';
import app from './app.js';

dotenv.config({
  path: fileURLToPath(new URL('./.env', import.meta.url)),
});
connectDB();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
