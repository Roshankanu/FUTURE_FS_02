// If a database operation fails, the error is automatically forwarded to the centralized error middleware.
const asyncHandler = (requestHandler) => {
  return (req, res, next) => {
    Promise.resolve(
      requestHandler(req, res, next)
    ).catch(next);
  };
};

export default asyncHandler;

