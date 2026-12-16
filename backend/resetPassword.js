const bcrypt = require("bcryptjs");
const pool = require("./src/config/db");
async function resetPassword() {
  const newPassword = "Test@12345";
  const hashedPassword = await bcrypt.hash(newPassword, 10);
  const result = await pool.query(
    `UPDATE users
     SET password = $1
     WHERE email = $2
     RETURNING id, email, password`,
    [hashedPassword, "sakshisingh25@navgurukul.org"]
  );
  console.log("User updated:", result.rowCount);
  const savedHash = result.rows[0]?.password;

  console.log(
    "Password matches saved hash:",
    await bcrypt.compare(newPassword, savedHash)
  );

  await pool.end();
}

resetPassword().catch(console.error);