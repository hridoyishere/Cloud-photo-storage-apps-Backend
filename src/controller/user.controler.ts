import { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pool from "../config/db";

const SALT_ROUNDS = 12;
const JWT_SECRET = process.env.JWT_SECRET!;

export async function createUser(req: Request, res: Response) {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "name, email and password are required" });
    }
    if (password.length < 8) {
      return res
        .status(400)
        .json({ message: "Password must be at least 8 characters" });
    }

    const existing = await pool.query("SELECT id FROM users WHERE email = $1", [
      email,
    ]);
    if (existing.rowCount && existing.rowCount > 0) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // --- insert ---
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash, phone)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, phone, is_blocked, is_logged_in, created_at`,
      [name, email, passwordHash, phone ?? null],
    );

    const token = jwt.sign(
      { sub: result.rows[0].id, email: result.rows[0].email },
      JWT_SECRET,
      {
        expiresIn: "7d",
      },
    );

    return res.status(201).json({
      message: "User created successfully",
      token,
      user: result.rows[0],
    });
  } catch (err) {
    console.error("createUser error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
}

// LOGIN
export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "email and password are required" });
    }

    // --- fetch user ---
    const result = await pool.query(
      `SELECT id, name, email, phone, password_hash, is_blocked
       FROM users WHERE email = $1`,
      [email],
    );

    if (result.rowCount === 0) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const user = result.rows[0];

    if (user.is_blocked) {
      return res.status(403).json({ message: "Account is blocked" });
    }

    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign({ sub: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: "7d",
    });

    await pool.query(
      "UPDATE users SET is_logged_in = TRUE, updated_at = NOW() WHERE id = $1",
      [user.id],
    );

    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
      },
    });
  } catch (err) {
    console.error("login error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
}

/* ------------------------------------------------------------------ */
/* LOGOUT (optional)                                                  */
/* ------------------------------------------------------------------ */
export async function logout(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.sub; // set by auth middleware
    if (userId) {
      await pool.query(
        "UPDATE users SET is_logged_in = FALSE, updated_at = NOW() WHERE id = $1",
        [userId],
      );
    }
    return res.json({ message: "Logged out" });
  } catch (err) {
    console.error("logout error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
}
