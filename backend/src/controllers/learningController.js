const pool = require("../config/db");
async function setActiveChapter(req, res) {
    const userId = req.user.id;
    const { active_chapter_id } = req.body;

    try {
        const record = await pool.query(
            `INSERT INTO user_learning_preferences
    (user_id, active_chapter_id)
    VALUES ($1, $2)
    ON CONFLICT (user_id)
    DO UPDATE SET
    active_chapter_id = EXCLUDED.active_chapter_id,
    updated_at = CURRENT_TIMESTAMP
    RETURNING *`,
            [userId, active_chapter_id]
        );
        res.status(200).json({
            status: "success",
            message: "added successfully",
            data: record.rows[0]
        });
    }
    catch (error) {
        console.error("Set active chapter error:", error);

        res.status(500).json({
            status: "error",
            message: "Failed to update active chapter"
        });
    }
}
async function getActiveChapter(req, res) {
    const userId = req.user.id;
    try{
    const result = await pool.query(
        `SELECT active_chapter_id, updated_at
         FROM user_learning_preferences
        WHERE user_id = $1`,
        [userId]
);
if (result.rows.length === 0) {
    return res.status(200).json({
        status: "success",
        message: "No active chapter selected yet",
        data: null
    });
}
 res.status(200).json({
            status: "success",
            message: "added successfully",
            data: result.rows[0]
        });
    }
    catch (error) {
        console.error("Get active chapter error:", error);

        res.status(500).json({
            status: "error",
            message: "Failed to fetch active chapter"
        });
    }
}
module.exports = { setActiveChapter,getActiveChapter }