import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { connectDatabase } from './config/database';
import { connectRedis } from './config/redis';
import { logger } from './utils/logger';
import { errorHandler } from './middleware/errorHandler';
import { rateLimitMiddleware } from './middleware/rateLimiter';
import authRoutes from './controllers/authController';
import campaignRoutes from './controllers/campaignController';
import platformRoutes from './controllers/platformController';
import fanzaRoutes from './controllers/fanzaController';

dotenv.config();

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3001",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(rateLimitMiddleware);

app.use('/api/auth', authRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/platforms', platformRoutes);
app.use('/api/fanza', fanzaRoutes);

app.use(errorHandler);

app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

async function startServer() {
  try {
    await connectDatabase();
    await connectRedis();
    
    server.listen(PORT, () => {
      logger.info(`サーバー起動: http://localhost:${PORT}`);
      logger.info(`環境: ${process.env.NODE_ENV}`);
    });
  } catch (error) {
    logger.error('サーバー起動エラー:', error);
    process.exit(1);
  }
}

io.on('connection', (socket) => {
  logger.info(`クライアント接続: ${socket.id}`);
  
  socket.on('disconnect', () => {
    logger.info(`クライアント切断: ${socket.id}`);
  });
});

startServer().catch(console.error);

export { io };
