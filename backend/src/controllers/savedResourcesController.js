
const pool = require("../config/db");
async function saveResource(req, res) {
  try {
    const userId = req.user.id;
    const resourceId = req.params.id;

    const result = await pool.query(
      `INSERT INTO saved_resources (user_id, resource_id)
       VALUES ($1, $2)
       ON CONFLICT (user_id, resource_id) DO NOTHING
       RETURNING id`,
      [userId, resourceId]
    );
    if (result.rows.length === 0) {
      return res.status(409).json({
        message: "You have already saved this resource"
      });
    }
    return res.status(201).json({
      message: "Resource saved successfully"
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Something went wrong"
    });
  }
}
async function unsaveResource(req, res) {
  try {
    const userId = req.user.id;
    const resourceId = req.params.id;

    const result = await pool.query(
      `DELETE FROM saved_resources
       WHERE user_id = $1 AND resource_id = $2
       RETURNING id`,
      [userId, resourceId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Saved resource not found"
      });
    }

    return res.status(200).json({
      message: "Resource removed from saved items"
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Something went wrong"
    });
  }
}
async function getSavedResources(req, res) {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT resources.*,
              saved_resources.saved_at
       FROM saved_resources
       JOIN resources
       ON saved_resources.resource_id = resources.id
       WHERE saved_resources.user_id = $1
       ORDER BY saved_resources.saved_at DESC`,
      [userId]
    );

    return res.status(200).json({
      status: "success",
      data: result.rows
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Something went wrong"
    });
  }
}
module.exports = {
  saveResource,
  unsaveResource,
  getSavedResources
};
