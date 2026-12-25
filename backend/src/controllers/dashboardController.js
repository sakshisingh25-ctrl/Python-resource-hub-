
const pool = require("../config/db");
const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const result = await pool.query(
      `SELECT
        (SELECT COUNT(*) FROM chapters) AS total_chapters,
        (SELECT COUNT(DISTINCT resource_id) FROM resource_history
        WHERE user_id = $1) AS watched_chapters,
        (SELECT COUNT(*) FROM saved_resources
         WHERE user_id = $1) AS saved_resources`,
      [userId]
    );
    res.status(200).json({
      status: "success",
      data: result.rows[0]
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);

    res.status(500).json({
      status: "error",
      message: "Failed to fetch dashboard statistics"
    });
  }
};
module.exports = { getDashboardStats };
