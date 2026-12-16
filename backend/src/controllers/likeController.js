const pool = require("../config/db");
async function likeResource(req, res) {
    try {
        const userId = req.user.id;
        const resourceId = req.params.id;
        const result = await pool.query(
            `INSERT INTO resource_likes (resource_id, user_id)
   VALUES ($1, $2)
   ON CONFLICT (resource_id, user_id) DO NOTHING
   RETURNING id`,
            [resourceId, userId]
        );
        if (result.rows.length === 0) {
            return res.status(409).json({
                message: "You have already liked this resource"
            });
        }

        return res.status(201).json({
            message: "Resource liked successfully"
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Something went wrong"
        });
    }
}
async function unlikeResource(req, res) {
  try {
    const userId = req.user.id;
    const resourceId = req.params.id;

    const result = await pool.query(
      `DELETE FROM resource_likes
       WHERE resource_id = $1 AND user_id = $2
       RETURNING id`,
      [resourceId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Like not found"
      });
    }

    return res.status(200).json({
      message: "Resource unliked successfully"
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Something went wrong"
    });
  }
}
module.exports = {
  likeResource,
  unlikeResource
};