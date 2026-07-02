// Standardized application error. Any code that throws this will be
// caught by asyncHandler -> errorMiddleware and returned with the right
// status code and a clean JSON payload.
class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'ApiError';
  }
}

export default ApiError;
