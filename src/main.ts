import { connectDB } from "./config/connetcDB";
import express from "express";
import cors from "cors";
import { authRouter } from "./routes/auth.routes";


const port = Number(process.env.PORT) || 3001;


connectDB();

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json());
app.use("/auth", authRouter);

app.get("/", (req, res) => {
  res.send("Hola mundo");
});

const PORT = port;

app.listen(PORT, () => {
  console.log(`Server corriendo en http://localhost:${PORT}`);
});
