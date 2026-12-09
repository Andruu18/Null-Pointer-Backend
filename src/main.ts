import { connectDB } from "./config/connetcDB";
import express from "express";


const port = Number(process.env.PORT) || 3001;


connectDB();

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Hola mundo");
});

const PORT = port;

app.listen(PORT, () => {
  console.log(`Server corriendo en http://localhost:${PORT}`);
});
