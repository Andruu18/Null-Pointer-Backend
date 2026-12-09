import express from "express";
import { userRouter } from "./Routes/User.Route";
import { groupRouter } from "./Routes/Group.Route";

const app = express();

app.use(express.json());
app.use("/users", userRouter);
app.use("/groups", groupRouter);

app.get("/", (req, res) => {
  res.send("Hola mundo");
});

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server corriendo en http://localhost:${PORT}`);
});
