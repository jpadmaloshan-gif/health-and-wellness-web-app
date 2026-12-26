
const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(__dirname)); 


app.post("/api/chat", async (req, res) => {
  const { message } = req.body;

  if (!message || message.trim() === "") {
    return res.json({ reply: "Please enter a valid question 😊" });
  }

 
  let reply;
  if (message.toLowerCase().includes("diet")) {
    reply = "🍎 A balanced diet includes fruits, vegetables, proteins, and whole grains!";
  } else if (message.toLowerCase().includes("exercise")) {
    reply = "🏃‍♂️ Regular exercise, at least 30 minutes a day, helps keep you healthy.";
  } else if (message.toLowerCase().includes("sleep")) {
    reply = "💤 Adults should aim for 7–9 hours of sleep each night.";
  } else if (message.toLowerCase().includes("stress")) {
    reply = "🧘 Deep breathing, meditation, and short breaks help manage stress.";
  } else {
    reply = "🤖 I’m still learning! Try asking me about diet, fitness, or mental health.";
  }

  res.json({ reply });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
