const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const dotenv = require("dotenv");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const { createClient } = require("@supabase/supabase-js");

dotenv.config();
const app = express();
app.use(cors());
app.use(bodyParser.json());

// Supabase setup
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

// Google AI Studio setup
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

app.post("/ask", async (req, res) => {
  try {
    const { question } = req.body;
    const result = await model.generateContent(question);
    const answer = result.response.text();

    await supabase.from("qa").insert([{ question, answer }]);

    res.json({ question, answer });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

app.get("/history", async (req, res) => {
  const { data, error } = await supabase.from("qa").select("*").order("id", { ascending: false });
  if (error) return res.status(500).json(error);
  res.json(data);
});

app.listen(5000, () => console.log("Server running on http://localhost:5000"));
