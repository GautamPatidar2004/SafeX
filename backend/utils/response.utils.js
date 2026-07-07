/**
 * SafeQR HTTP Response Utility Helpers
 */

/**
 * Sends a structured success API response
 * @param {object} res Express response object
 * @param {object} data Payload object to attach
 * @param {number} status HTTP Status code (default 200)
 */
export const sendSuccess = (res, data, status = 200) => {
  return res.status(status).json({
    success: true,
    ...data
  });
};

/**
 * Sends a structured error API response
 * @param {object} res Express response object
 * @param {string} message User friendly description of error
 * @param {number} status HTTP Status code (default 500)
 * @param {object} details Optional error debug parameters
 */
export const sendError = (res, message, status = 500, details = null) => {
  return res.status(status).json({
    success: false,
    error: {
      message,
      status,
      ...(details && { details })
    }
  });
};
