"use strict";
// import { PrismaMariaDb } from "@prisma/adapter-mariadb";
// import { PrismaClient } from "@prisma/client";
Object.defineProperty(exports, "__esModule", { value: true });
// const adapter = new PrismaMariaDb({
//     host: process.env.DB_HOST!,
//     port: Number(process.env.DB_PORT!),
//     user: process.env.DB_USER!,
//     password: process.env.DB_PASSWORD!,
//     database: process.env.DB_NAME!,
// });
// // const adapter = new PrismaMariaDb(process.env.DATABASE_URL!);
// const prisma = new PrismaClient({
//     adapter
// });
// export default prisma;
require("dotenv/config");
const adapter_mariadb_1 = require("@prisma/adapter-mariadb");
const client_1 = require("@prisma/client");
function requiredEnv(name) {
    const value = process.env[name];
    if (!value) {
        throw new Error(`Missing environment variable: ${name}`);
    }
    return value;
}
const adapter = new adapter_mariadb_1.PrismaMariaDb({
    host: requiredEnv("DB_HOST"),
    port: Number(process.env.DB_PORT || 3306),
    user: requiredEnv("DB_USER"),
    password: requiredEnv("DB_PASSWORD"),
    database: requiredEnv("DB_NAME"),
    connectionLimit: 10,
    acquireTimeout: 10000,
    connectTimeout: 5000,
    allowPublicKeyRetrieval: true,
});
const prisma = new client_1.PrismaClient({ adapter });
exports.default = prisma;
//# sourceMappingURL=prisma.js.map