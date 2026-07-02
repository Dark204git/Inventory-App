// Wraps async route handlers so thrown errors are forwarded to Express'
// centralized error middleware instead of crashing the process.
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export default asyncHandler;
