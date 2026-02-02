"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticateToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const authenticateToken = (req, res, next) => {
    // 1. Get token from the header 
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token)
        return res.status(401).json({ message: "No token provided" });
    // 2. Verify the token
    jsonwebtoken_1.default.verify(token, process.env.JWT_ACCESS_SECRET, (err, user) => {
        if (err)
            return res.status(403).json({ message: "Invalid or expired token" });
        // 3. Save the user info in the request so we know WHO is making the request
        req.user = user;
        next();
    });
};
exports.authenticateToken = authenticateToken;
