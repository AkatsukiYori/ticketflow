import express, { Request, Response } from "express";
import path from "path";

const app = express();
const PORT = process.env.port || 8008;

app.use("/ticketflow", express.static(path.join(__dirname, "dist")));
app.get("/ticketflow/{*splat}", (req: Request, res: Response) => {
    res.sendFile(path.join(__dirname, "dist/index.html"));
});
app.get("/ticketflow", (req: Request, res: Response) => {
    res.redirect("/ticketflow/");
});

app.listen(PORT, () => {
    console.log(`Frontend running server on PORT : ${PORT}`);
});