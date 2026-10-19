"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
const express_1 = __importDefault(require("express"));
const main_1 = __importDefault(require("./routes/main"));
const push_route_1 = __importDefault(require("./routes/push.route"));
const cors_1 = __importDefault(require("cors"));
const http_1 = __importDefault(require("http"));
const path_1 = __importDefault(require("path"));
require("./scheduler/index");
dotenv_1.default.config();
const allowOrigins = (process.env.ALLOW_ORIGINS ?? "").split(",").map((origin) => origin.trim()).filter(Boolean);
const APP_PORT = process.env.APP_PORT;
const app = (0, express_1.default)();
const server = http_1.default.createServer(app);
app.use((0, cors_1.default)({
    origin: (origin, callback) => {
        if (!origin) {
            return callback(null, true);
        }
        if (allowOrigins.includes(origin)) {
            return callback(null, true);
        }
        return callback(new Error("Origin tidak diizinkan oleh CORS."));
    },
    credentials: true,
    allowedHeaders: "Content-Type, Authorization"
}));
app.use(express_1.default.json());
app.use("/api-ticketflow", main_1.default);
app.use("/api-ticketflow/uploads", express_1.default.static(path_1.default.join(process.cwd(), "uploads")));
app.use("/api-ticketflow/push", push_route_1.default);
server.listen(APP_PORT, () => {
    console.log(`Server running on port ${APP_PORT}`);
});
//# sourceMappingURL=index.js.map