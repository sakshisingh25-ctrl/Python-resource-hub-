const pool = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

async function registerUser(req, res) {
  try {
    const { name, email, password } = req.body;
    const existingUser = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );

    if (existingUser.rows.length > 0) {
      return res.status(400).json({
        message: "User already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await pool.query(
      `INSERT INTO users (name, email, password)
       VALUES ($1, $2, $3)
       RETURNING id, name, email,role`,
      [name, email, hashedPassword]
    );
    const token = jwt.sign(
      { id: newUser.rows[0].id },
      process.env.JWT_SECRET,
      { expiresIn: "30d" }
    );
    return res.status(201).json({
      message: "User registered successfully",
      token,
      user: newUser.rows[0]
    });

  } catch (err) {
    console.error("Error registering user:", err);

    return res.status(500).json({
      message: "Error registering user",
      status: "error"
    });
  }
}
async function loginUser(req, res) {
  try {
    const { email, password } = req.body;
    console.log("Login email:", email);
    console.log("Password received:", Boolean(password));
    const user = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );
    if (user.rows.length === 0) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }
    const savedHash = user.rows[0].password;
    console.log("Hash exists:", Boolean(savedHash));
    console.log("Hash length:", savedHash?.length);
    console.log(
      "Test password comparison:",
      await bcrypt.compare("Test@12345", savedHash)
    );
    if (user.rows.length === 0) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    const isPasswordValid = await bcrypt.compare(password, user.rows[0].password);
    console.log("Email found:", user.rows.length > 0);
    console.log("Password comparison:", isPasswordValid);
    console.log("Password length:", password.length);
    console.log("Matches test password:", password === "Test@12345");
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    const token = jwt.sign({ id: user.rows[0].id }, process.env.JWT_SECRET, { expiresIn: "30d" });
    res.status(200).json({
      message: "Login successful", token, user: {
        id: user.rows[0].id,
        name: user.rows[0].name,
        email: user.rows[0].email,
        role: user.rows[0].role
      }
    });
  } catch (err) {
    console.error("Error logging in user:", err);
    res.status(500).json({ message: "Error logging in user", status: "error" });
  }
}

async function resetPassword(req, res) {
  try {
    const { email, newPassword } = req.body;

    const user = await pool.query(
      "SELECT id FROM users WHERE email = $1",
      [email]
    );

    if (user.rows.length === 0) {
      return res.status(404).json({
        message: "Email not registered"
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await pool.query(
      "UPDATE users SET password = $1 WHERE email = $2",
      [hashedPassword, email]
    );

    return res.status(200).json({
      message: "Password reset successfully"
    });

  } catch (error) {
    console.error("Password reset error:", error);

    return res.status(500).json({
      message: "Unable to reset password"
    });
  }
}
async function getCurrentUser(req, res) {
  const user_id = req.user.id;
  try {
    const user = await pool.query(
      "SELECT id, name, email,role,created_at FROM users WHERE id = $1",
      [user_id]
    );
    if (user.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ status: "success", user: user.rows[0] });
  } catch (err) {
    console.error("Error fetching user:", err);
    res.status(500).json({ message: "Error fetching user", status: "error" });
  }

}
module.exports = { registerUser, loginUser, getCurrentUser, resetPassword }