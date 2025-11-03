const express = require("express");
const jwt = require("jsonwebtoken");
const bodyParser = require("body-parser");

const app = express();
app.use(bodyParser.json());

const users = [{ id: 1, username: "user1", password: "password1", balance: 1000 }];
const JWT_SECRET = "your_secret_key";

function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) return res.sendStatus(401);
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
}

app.post("/login", (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username && u.password === password);
  if (!user) return res.status(401).json({ message: "Invalid credentials" });
  const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: "1h" });
  res.json({ token });
});

app.get("/balance", authenticateToken, (req, res) => {
  const user = users.find(u => u.id === req.user.id);
  res.json({ balance: user.balance });
});

app.post("/transfer", authenticateToken, (req, res) => {
  const { amount, to } = req.body;
  const sender = users.find(u => u.id === req.user.id);
  const receiver = users.find(u => u.username === to);
  if (!receiver) return res.status(404).json({ message: "Receiver not found" });
  if (sender.balance < amount) return res.status(400).json({ message: "Insufficient balance" });
  sender.balance -= amount;
  receiver.balance += amount;
  res.json({ message: "Transfer successful", balance: sender.balance });
});

app.listen(3000, () => console.log("Server running on port 3000"));
