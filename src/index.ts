import photoRoute from "./route/photo.routes.js"

import dotenv from "dotenv";
dotenv.config();

import express, { Request, Response } from "express";
import db from "./config/db.js"; 

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get("/", (req: Request, res: Response) => {
  res.json({ message: "TypeScript Node.js backend is running!" });
});

app.use("/api",photoRoute)
const startServer = async () => {
  try {
    // 1. Verify database connection first
    await db.query("SELECT NOW()");
    console.log("PostgreSQL connected successfully!");

    // 2. Start listening only after DB is confirmed ready
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to connect to database:", error);
    await db.end();
    process.exit(1); 
  }
};

startServer();
