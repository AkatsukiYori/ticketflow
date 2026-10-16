import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.port || 8008;

app.use("/ticketflow", express.static(path.join(__dirname, "dist")));
app.get("/ticketflow/{*splat}", (req, res) => {
    res.sendFile(path.join(__dirname, "dist/index.html"));
});
app.get("/ticketflow", (req, res) => {
    res.redirect("/ticketflow/");
});

app.listen(PORT, () => {
    console.log(`Frontend running server on PORT : ${PORT}`);
});