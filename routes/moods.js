import express from "express";
import { db } from "../db.js";
import { getAIResponse } from "../services/aiService.js";

const router = express.Router();

// Create a new mood entry and get AI feedback
router.post("/", async (req, res) => {
  try {
    const { user_id, mood_text } = req.body;

    // 🌟 EXTRA CREDIT: Input Validation (Reject empty mood)
    if (!mood_text || mood_text.trim() === "") {
      return res.status(400).json({ error: "Mood text cannot be empty!" });
    }

    // 1. Save the user's mood
    const [result] = await db.query(
      "INSERT INTO mood_entries (user_id, mood_text) VALUES (?, ?)",
      [user_id, mood_text]
    );

    // 2. Get response from AI service
    const aiMessage = await getAIResponse(mood_text);

    // 3. Store the AI's response linked to the mood entry
    await db.query(
      "INSERT INTO ai_responses (mood_entry_id, ai_message) VALUES (?, ?)",
      [result.insertId, aiMessage]
    );

    res.status(201).json({ 
      message: "Mood saved", 
      aiMessage 
    });
  } catch (error) {
    console.error("Error saving mood:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Get a list of all moods with user names and AI responses
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT m.id, u.full_name, m.mood_text, a.ai_message, m.created_at
      FROM users u
      JOIN mood_entries m ON u.id = m.user_id
      JOIN ai_responses a ON m.id = a.mood_entry_id
      ORDER BY m.created_at DESC
    `);

    res.json(rows);
  } catch (error) {
    console.error("Error fetching moods:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// 🌟 EXTRA CREDIT: DELETE /api/moods/:id
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // Kailangan nating burahin muna ang response sa ai_responses dahil sa foreign key
    await db.query("DELETE FROM ai_responses WHERE mood_entry_id = ?", [id]);
    const [result] = await db.query("DELETE FROM mood_entries WHERE id = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Mood entry not found" });
    }

    res.json({ message: "Mood entry deleted successfully" });
  } catch (error) {
    console.error("Error deleting mood:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

export default router;