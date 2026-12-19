import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import session from 'express-session';
import batchRoutes from './routes/batchRoutes.js';
import healthRoutes from './routes/healthRoutes.js';
import authRoutes from './routes/authRoutes.js';
import mcpRoutes from './routes/mcpRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import sessionFileStore from 'session-file-store';
dotenv.config();

const app = express();

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));
app.use(express.json());
const FileStore = sessionFileStore(session);
app.use(session({
    store: new FileStore({
        path: './sessions',
        ttl: 24 * 60 * 60,
        retries: 0
    }),
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        maxAge: 24 * 60 * 60 * 1000
    }
}));
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/mcp', mcpRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/batches', batchRoutes);
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});