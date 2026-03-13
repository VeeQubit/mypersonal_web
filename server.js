const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const bcrypt = require("bcryptjs");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Connect SQLite database
const db = new sqlite3.Database("./database.db", (err) => {
  if (err) {
    console.error("Database connection error:", err.message);
  } else {
    console.log("Connected to SQLite database");
  }
});

// Create tables if they do not exist
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS details (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userEmail TEXT NOT NULL,
      title TEXT NOT NULL,
      username TEXT NOT NULL,
      password TEXT NOT NULL,
      note TEXT
    )
  `);
});

// Home route
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Signup API
app.post("/api/signup", async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    db.run(
      `INSERT INTO users (name, email, password) VALUES (?, ?, ?)`,
      [name, email, hashedPassword],
      function (err) {
        if (err) {
          if (err.message.includes("UNIQUE")) {
            return res.status(400).json({ message: "User already exists" });
          }
          return res.status(500).json({ message: "Signup failed" });
        }

        res.status(201).json({ message: "Signup successful" });
      }
    );
  } catch (error) {
    res.status(500).json({ message: "Server error during signup" });
  }
});

// Login API
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  db.get(`SELECT * FROM users WHERE email = ?`, [email], async (err, user) => {
    if (err) {
      return res.status(500).json({ message: "Server error during login" });
    }

    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    res.status(200).json({
      message: "Login successful",
      user: {
        name: user.name,
        email: user.email
      }
    });
  });
});

// Save detail API
app.post("/api/details", (req, res) => {
  const { userEmail, title, username, password, note } = req.body;

  if (!userEmail || !title || !username || !password) {
    return res.status(400).json({ message: "Required fields are missing" });
  }

  db.run(
    `INSERT INTO details (userEmail, title, username, password, note) VALUES (?, ?, ?, ?, ?)`,
    [userEmail, title, username, password, note],
    function (err) {
      if (err) {
        return res.status(500).json({ message: "Error saving detail" });
      }

      res.status(201).json({ message: "Detail saved successfully" });
    }
  );
});

// Get all details for one user
app.get("/api/details/:email", (req, res) => {
  const email = req.params.email;

  db.all(`SELECT * FROM details WHERE userEmail = ?`, [email], (err, rows) => {
    if (err) {
      return res.status(500).json({ message: "Error fetching details" });
    }

    res.status(200).json(rows);
  });
});

// Delete detail
app.delete("/api/details/:id", (req, res) => {
  const id = req.params.id;

  db.run(`DELETE FROM details WHERE id = ?`, [id], function (err) {
    if (err) {
      return res.status(500).json({ message: "Error deleting detail" });
    }

    res.status(200).json({ message: "Detail deleted successfully" });
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});