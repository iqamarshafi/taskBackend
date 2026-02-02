"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_1 = __importDefault(require("../db"));
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// CREATE a task
router.post('/', auth_1.authenticateToken, async (req, res) => {
    const { title } = req.body;
    const task = await db_1.default.task.create({
        data: { title, userId: req.user.id }
    });
    res.json(task);
});
// GET all tasks (with SEARCH and PAGINATION)
router.get('/', auth_1.authenticateToken, async (req, res) => {
    const { page = 1, limit = 10, search, status } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    // 1. Start with the mandatory filter (the user's own tasks)
    const whereClause = {
        userId: req.user.id,
    };
    // 2. Only add 'status' if it actually exists in the request
    if (status) {
        whereClause.status = String(status);
    }
    // 3. Only add 'title' search if it actually exists
    if (search) {
        whereClause.title = {
            contains: String(search),
        };
    }
    try {
        const tasks = await db_1.default.task.findMany({
            where: whereClause,
            skip: skip,
            take: Number(limit),
            orderBy: { createdAt: 'desc' }
        });
        res.json(tasks);
    }
    catch (error) {
        res.status(500).json({ message: "Error fetching tasks" });
    }
});
// TOGGLE status
router.patch('/:id/toggle', auth_1.authenticateToken, async (req, res) => {
    const task = await db_1.default.task.findUnique({ where: { id: Number(req.params.id) } });
    if (!task || task.userId !== req.user.id)
        return res.status(404).json({ message: "Task not found" });
    const updated = await db_1.default.task.update({
        where: { id: task.id },
        data: { status: task.status === 'completed' ? 'pending' : 'completed' }
    });
    res.json(updated);
});
// UPDATE a task title or status
router.put('/:id', auth_1.authenticateToken, async (req, res) => {
    const { id } = req.params;
    const { title, status } = req.body;
    try {
        const task = await db_1.default.task.findUnique({ where: { id: Number(id) } });
        if (!task || task.userId !== req.user.id) {
            return res.status(404).json({ message: "Task not found or unauthorized" });
        }
        const updatedTask = await db_1.default.task.update({
            where: { id: Number(id) },
            data: {
                title: title || undefined,
                status: status || undefined
            },
        });
        res.json(updatedTask);
    }
    catch (error) {
        res.status(500).json({ message: "Update failed" });
    }
});
// delete task
router.delete('/:id', auth_1.authenticateToken, async (req, res) => {
    const { id } = req.params;
    try {
        const task = await db_1.default.task.findUnique({
            where: { id: Number(id) },
        });
        if (!task || task.userId !== Number(req.user.id)) {
            return res.status(403).json({ message: "Forbidden" });
        }
        await db_1.default.task.delete({
            where: { id: Number(id) },
        });
        res.json({ message: "Task deleted successfully" });
    }
    catch (error) {
        res.status(500).json({ message: "Delete failed" });
    }
});
exports.default = router;
