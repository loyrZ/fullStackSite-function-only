"use strict";
require("dotenv").config();
const mysql = require("mysql2/promise");

async function getConnection() {
    return await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        port: process.env.DB_PORT,
    });
}

(async function main() {
    let connection = null;

    try {
        connection = await getConnection();

        await connection.query(`USE ${process.env.DB_NAME}`);

        // Disable foreign key checks so drop order doesn't matter
        await connection.query(`SET FOREIGN_KEY_CHECKS = 0`);

        await connection.query(`DROP TABLE IF EXISTS comments`);
        await connection.query(`DROP TABLE IF EXISTS likes`);
        await connection.query(`DROP TABLE IF EXISTS thoughts`);
        await connection.query(`DROP TABLE IF EXISTS posts`);
        await connection.query(`DROP TABLE IF EXISTS users`);

        // Re-enable foreign key checks
        await connection.query(`SET FOREIGN_KEY_CHECKS = 1`);

        console.log("All tables dropped successfully.");
        connection.close();
    } catch (error) {
        console.error(error);
        if (connection) connection.close();
    }
})();