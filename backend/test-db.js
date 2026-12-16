const pool=require("./src/config/db");

async function testDatabaseConnection() {
  try {
    const data = await pool.query("SELECT NOW()");
    console.log("Database connection successful:", data.rows[0]);
  } catch (error) {
    console.error("Error testing database connection:", error);
  }
}

testDatabaseConnection();