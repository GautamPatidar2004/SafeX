import { sendError } from '../utils/response.utils.js';

/**
 * Global Express Exception Error Handler Middleware
 */
export const errorHandler = (err, req, res, next) => {
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'An unexpected error occurred within the SafeQR security engine.';

  console.error(`[SYSTEM ERROR] ${status} - ${message}`);
  
  if (err.stack && process.env.NODE_ENV !== 'production') {
    console.error(err.stack);
  }

  // Send uniform JSON error format
  return sendError(
    res, 
    message, 
    status, 
    process.env.NODE_ENV !== 'production' ? { stack: err.stack } : null
  );
};
export default errorHandler;
