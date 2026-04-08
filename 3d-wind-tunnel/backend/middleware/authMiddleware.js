const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      // Get token from header (Bearer <token>)
      token = req.headers.authorization.split(" ")[1];

      // Verify token authenticity
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Get user from the JWT payload and attach to request object
      req.user = await User.findById(decoded.id).select("-password");

      next();
    } catch (error) {
      console.error(error);
      res.status(401).json({ message: "Not authorized, token failed verification" });
    }
  }

  if (!token) {
    res.status(401).json({ message: "Not authorized, no HTTP token provided" });
  }
};

module.exports = { protect };
