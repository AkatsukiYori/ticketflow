"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendPushNotification = void 0;
const web_push_1 = __importDefault(require("web-push"));
const dotenv_1 = __importDefault(require("dotenv"));
const node_path_1 = __importDefault(require("node:path"));
dotenv_1.default.config({
    path: node_path_1.default.resolve(__dirname, "../../.env")
});
const publicKey = process.env.VAPID_PUBLIC_KEY;
const privateKey = process.env.VAPID_PRIVATE_KEY;
if (!publicKey || !privateKey) {
    throw new Error("VAPID Key belum terbaca.");
}
web_push_1.default.setVapidDetails("mailto:it01.pps@gmail.com", publicKey, privateKey);
const sendPushNotification = async (subscription, title, body, url) => {
    await web_push_1.default.sendNotification(subscription, JSON.stringify({
        title,
        body,
        url
    }));
};
exports.sendPushNotification = sendPushNotification;
//# sourceMappingURL=push.service.js.map