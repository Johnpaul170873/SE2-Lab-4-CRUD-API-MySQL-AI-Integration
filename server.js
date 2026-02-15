import express from "express";
import moodRoutes from "./routes/moods.js"; // Siguraduhin na tama ang path dito

const app = express(); // 👈 Eto yung nawawala kaya "app is not defined"
const PORT = 3000;

// Middlewares
app.use(express.json()); // Para mabasa yung JSON na pinapadala natin sa curl

// Routes
app.use("/api/moods", moodRoutes);

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});