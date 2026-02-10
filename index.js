require("dotenv").config();
const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();
app.use(cors());
app.use(express.json());

const EMAIL = process.env.OFFICIAL_EMAIL;

function isPrime(num) {
  if (num <= 1) return false;
  for (let i = 2; i <= Math.sqrt(num); i++) {
    if (num % i === 0) return false;
  }
  return true;
}

function fibonacci(n) {
  const result = [];
  let a = 0, b = 1;
  for (let i = 0; i < n; i++) {
    result.push(a);
    [a, b] = [b, a + b];
  }
  return result;
}

function gcd(a, b) {
  return b === 0 ? a : gcd(b, a % b);
}

function hcf(arr) {
  return arr.reduce((a, b) => gcd(a, b));
}

function lcm(arr) {
  return arr.reduce((a, b) => (a * b) / gcd(a, b));
}

app.get("/health", (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: EMAIL
  });
});

app.post("/bfhl", async (req, res) => {
  try {
    const body = req.body;
    const keys = Object.keys(body);

    if (keys.length !== 1) {
      return res.status(400).json({
        is_success: false,
        official_email: EMAIL,
        data: "Invalid input"
      });
    }

    const key = keys[0];

    if (key === "fibonacci") {
      const n = body.fibonacci;
      if (!Number.isInteger(n) || n <= 0) throw new Error();
      return res.json({
        is_success: true,
        official_email: EMAIL,
        data: fibonacci(n)
      });
    }

    if (key === "prime") {
      const arr = body.prime;
      if (!Array.isArray(arr) || arr.some(x => !Number.isInteger(x))) throw new Error();
      return res.json({
        is_success: true,
        official_email: EMAIL,
        data: arr.filter(isPrime)
      });
    }

    if (key === "lcm") {
      const arr = body.lcm;
      if (!Array.isArray(arr) || arr.some(x => !Number.isInteger(x) || x <= 0)) throw new Error();
      return res.json({
        is_success: true,
        official_email: EMAIL,
        data: lcm(arr)
      });
    }

    if (key === "hcf") {
      const arr = body.hcf;
      if (!Array.isArray(arr) || arr.some(x => !Number.isInteger(x) || x <= 0)) throw new Error();
      return res.json({
        is_success: true,
        official_email: EMAIL,
        data: hcf(arr)
      });
    }

    if (key === "AI") {
      const question = body.AI;
      if (typeof question !== "string" || question.trim() === "") throw new Error();

      try {
        const response = await axios.post(
          "https://api.openai.com/v1/chat/completions",
          {
            model: "gpt-3.5-turbo",
            messages: [{ role: "user", content: question }],
            max_tokens: 10
          },
          {
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
            }
          }
        );

        const text = response.data.choices[0].message.content;
        const answer = text.trim().split(/\s+/)[0].replace(/[^a-zA-Z]/g, "");

        return res.json({
          is_success: true,
          official_email: EMAIL,
          data: answer
        });
      } catch (err) {
        return res.status(500).json({
          is_success: false,
          official_email: EMAIL,
          data: "AI service unavailable"
        });
      }
    }

    throw new Error();

  } catch (err) {
    return res.status(400).json({
      is_success: false,
      official_email: EMAIL,
      data: "Invalid input"
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});