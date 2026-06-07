import "dotenv/config";
import express from 'express';
import morgan from 'morgan';
import jwt from 'jsonwebtoken';
import cookies from 'cookie-parser';
import cors from 'cors';

import authRoutes from './routes/auth.routes.js';

const app = express();

app.use(morgan('dev'));
app.use(express.json()); // critical for parsing JSON bodies containing firebase tokens
app.use(cookies());
app.use(cors({
    origin: ['http://localhost:5173', /\.localhost$/],
    credentials: true,   // critical — allows cookies in cross-origin requests
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
}));

app.set('trust proxy', 1);
app.get("/_status/healthz", (req, res) => {
    res.status(200).json({ status: 'ok' });
});

app.get("/_status/readyz", (req, res) => {
    res.status(200).json({ status: 'ready' });
});

app.use('/api/auth', authRoutes);

export default app;
