const { Pool } = require("pg");
require("dotenv").config();
const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
});
pool.query("SELECT current_user, current_database()")
    .then(result => {
        console.log("Database connection:", result.rows[0]);
    })
    .catch(error => {
        console.error("Database connection error:", error);
    });
async function testConnection() {
    try {
        const data = await pool.query("SELECT NOW()");
        console.log(data.rows[0]);
    } catch (error) {
        console.error("Error testing database connection:", error);
    }
}
module.exports = pool;