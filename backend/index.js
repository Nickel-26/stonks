// required packages
import path from 'path';
import http from 'http';
import cors from 'cors';
import dotenv from "dotenv";
import express from 'express';
import mongoose from 'mongoose';
import { fileURLToPath } from 'url';
import { Server } from 'socket.io';

// api functions and routes
import stockRoutes from './routes/stocks.js';
import userRoutes from './routes/users.js';
import purchasedStockRoutes from './routes/purchased_stocks.js';
import actionLogRoutes from './routes/action_logs.js';
import transactionRoutes from './routes/transactions.js';
import rulesRoutes from './routes/rules.js';
import historyRoutes from './routes/history.js';
import aiRoutes from './routes/ai.js';
import { tickers } from './web_sockets/tickers.js';

// environment configuration
dotenv.config({ path: path.join(path.dirname(fileURLToPath(import.meta.url)), '.env') });
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// setup express.js and socket.io
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3001",
    methods: ["GET", "POST"],
    credentials: true
  }
});

// express.js configuration
app.use(express.json({ extended: true }))
app.use(express.urlencoded({ extended: true }))
app.use(cors());

// express.js routes
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/index.html');
});
app.use('/stocks', stockRoutes);
app.use('/user', userRoutes);
app.use('/purchased', purchasedStockRoutes);
app.use('/logs', actionLogRoutes);
app.use('/transactions', transactionRoutes);
app.use('/rules', rulesRoutes);
app.use('/history', historyRoutes);
app.use('/ai', aiRoutes);
app.get('*', (req, res) => {
  res.status(404).sendFile(__dirname + '/not_found.html');
});

// socket.io data emission
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
});

// Start price simulations once on server startup
tickers(io);

// mongodb and server connections
const CONNECTION_URL = process.env.MONGO_CONNECTION_STRING;
const PORT = process.env.PORT || 5000;

mongoose.connect(CONNECTION_URL, { useNewUrlParser: true, useUnifiedTopology: true, useCreateIndex: true })
  .then(() => server.listen(PORT, () => console.log(`Node.JS Server Running on Port: ${PORT}`)))
  .catch((error) => console.log(`An error has occurred: ${error}`));

mongoose.set('useFindAndModify', false);
