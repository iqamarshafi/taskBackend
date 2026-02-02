"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const db_1 = __importDefault(require("../db"));
const router = (0, express_1.Router)();
// REGISTRATION
router.post('/register', async (req, res) => {
    const { email, password } = req.body;
    // Hash password before saving
    const hashedPassword = await bcrypt_1.default.hash(password, 10);
    try {
        const user = await db_1.default.user.create({
            data: { email, password: hashedPassword }
        });
        res.status(201).json({ message: "User registered successfully" });
    }
    catch (error) {
        res.status(400).json({ message: "Email already exists" });
    }
});
// LOGIN
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    const user = await db_1.default.user.findUnique({ where: { email } });
    if (user && await bcrypt_1.default.compare(password, user.password)) {
        const accessToken = jsonwebtoken_1.default.sign({ id: user.id }, process.env.JWT_ACCESS_SECRET, { expiresIn: '15m' });
        const refreshToken = jsonwebtoken_1.default.sign({ id: user.id }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
        res.json({ accessToken, refreshToken });
    }
    else {
        res.status(401).json({ message: "Invalid credentials" });
    }
});
exports.default = router;
