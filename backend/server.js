import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';

// Middleware & Router Imports
import { requestLogger } from './middlewares/logger.js';
import scanRoutes from './routes/scan.routes.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { connectDatabase } from './config/db.js';

// Load environmental variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security Middlewares
app.use(helmet()); // Secure HTTP headers
app.use(cors());   // Enable cross-origin resource sharing
app.use(express.json()); // Parse JSON requests

// Logging Middleware
app.use(requestLogger);

// Initialize DB (Mock Standby)
connectDatabase();

// Basic Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'healthy',
    message: 'SafeQR Backend Security Engine is operational.',
    timestamp: new Date().toISOString()
  });
});

// Mount Scanner Router
app.use('/api/scan', scanRoutes);

// Global Exception Handler Middleware
app.use(errorHandler);

// Start listening
app.listen(PORT, () => {
  console.log(`=================================================`);
  console.log(` SafeQR Backend Security Engine Active           `);
  console.log(` URL: http://localhost:${PORT}                   `);
  console.log(` Mode: ${process.env.NODE_ENV || 'development'}  `);
  console.log(`=================================================`);
});
