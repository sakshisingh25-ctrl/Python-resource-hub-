
const pool = require("../config/db");
async function startResource(req, res) {
  try {
    const userId = req.user.id;
    const resourceId = req.params.id;
    const result = await pool.query(
      `INSERT INTO resource_history
       (user_id, resource_id)
       VALUES ($1, $2)
       ON CONFLICT (user_id, resource_id)
       DO UPDATE SET last_viewed_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [userId, resourceId]
    );
    res.status(200).json({
      message: "Resource history updated",
      data: result.rows[0]
    });
  } catch (error) {
    console.error("Start resource error:", error);
    res.status(500).json({ message: "Unable to update history" });
  }
}
async function getResourceHistory(req, res) {
  try {
    const userId = req.user.id;
    const result = await pool.query(
      `SELECT
        rh.id,
        rh.status,
        rh.started_at,
        rh.last_viewed_at,
        rh.completed_at,
        r.*
       FROM resource_history rh
       JOIN resources r ON rh.resource_id = r.id
       WHERE rh.user_id = $1
       ORDER BY rh.last_viewed_at DESC`,
      [userId]
    );

    res.status(200).json({
      data: result.rows
    });
  } catch (error) {
    console.error("Get history error:", error);
    res.status(500).json({ message: "Unable to fetch history" });
  }
}
async function completeResource(req, res) {
  try {
    const userId = req.user.id;
    const resourceId = req.params.id;

    const result = await pool.query(
      `UPDATE resource_history
       SET status = 'completed',
           completed_at = CURRENT_TIMESTAMP
       WHERE user_id = $1 AND resource_id = $2
       RETURNING *`,
      [userId, resourceId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Resource not found in learning history"
      });
    }
    res.status(200).json({
      message: "Resource marked as completed",
      data: result.rows[0]
    });
  } catch (error) {
    console.error("Complete resource error:", error);
    res.status(500).json({ message: "Unable to complete resource" });
  }
}
module.exports = {
  startResource,
  getResourceHistory,
  completeResource,
};
