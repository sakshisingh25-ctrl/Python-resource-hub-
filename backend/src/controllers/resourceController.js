const pool = require("../config/db");
async function createResource(req, res) {
    const { title, description, url, type, chapter_id, difficulty, thumbnail } = req.body;
    const userId = req.user.id;
    try {
        const data = await pool.query(
            "INSERT INTO resources (title, description, type, chapter_id, url, difficulty, thumbnail, user_id) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *",
            [title, description, type, chapter_id, url, difficulty, thumbnail, userId]
        );
        res.status(201).json({
            message: "Resource created successfully",
            status: "success",
            data: data.rows[0]
        });
    } catch (err) {
        console.error("Error inserting resource:", err);
        res.status(500).json({ message: "Error inserting resource", status: "error" });
    }
}
async function getResourceById(req, res) {
    const { id } = req.params;
    try {
        const result = await pool.query(
            "SELECT * FROM resources WHERE id = $1",
            [id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({
                status: "error",
                message: "Resource not found"
            });
        }
        res.status(200).json({
            status: "success",
            data: result.rows[0]
        });
    } catch (error) {
        console.error("Get resource error:", error);

        res.status(500).json({
            status: "error",
            message: "Error fetching resource"
        });
    }
}

async function getAllResources(req, res) {
    const {
        chapter_id,
        type,
        difficulty,
        search,
        limit,
        page,
        user_id
    } = req.query;
    const userId = req.user?.id || null;
    const pageNumber = Math.max(1, parseInt(page, 10) || 1);

    const limitNumber = Math.min(
        Math.max(1, parseInt(limit, 10) || 10),
        100
    );
    const offset = (pageNumber - 1) * limitNumber;
    let conditions = [];
    let values = [];

    if (chapter_id) {
        conditions.push(
            `resources.chapter_id = $${values.length + 1}`
        );
        values.push(chapter_id);
    }
    if (type) {
        conditions.push(
            `resources.type = $${values.length + 1}`
        );
        values.push(type);
    }
    if (difficulty) {
        conditions.push(
            `resources.difficulty = $${values.length + 1}`
        );
        values.push(difficulty);
    }
    if (search) {
        conditions.push(
            `resources.title ILIKE $${values.length + 1}`
        );
        values.push(`%${search}%`);
    }
    if (user_id) {
        conditions.push(
            `resources.user_id = $${values.length + 1}`
        );
        values.push(user_id);
    }
    const whereClause = conditions.length > 0
        ? `WHERE ${conditions.join(" AND ")}`
        : "";

    try {
        const countQuery = `
            SELECT COUNT(*)
            FROM resources
            ${whereClause}
        `;

        const countResult = await pool.query(
            countQuery,
            values
        );
        const userIdPosition = values.length + 1;

        let query = `
            SELECT
                resources.*,
                chapters.name AS chapter_name,

                (
                    SELECT COUNT(*)
                    FROM resource_likes rl
                    WHERE rl.resource_id = resources.id
                ) AS like_count,

                EXISTS (
                    SELECT 1
                    FROM resource_likes rl
                    WHERE rl.resource_id = resources.id
                    AND rl.user_id = $${userIdPosition}
                ) AS is_liked

            FROM resources
            JOIN chapters
                ON resources.chapter_id = chapters.id

            ${whereClause}

            ORDER BY resources.id DESC

            LIMIT $${values.length + 2}
            OFFSET $${values.length + 3}
        `;
        const queryValues = [
            ...values,
            userId,
            limitNumber,
            offset
        ];
        const result = await pool.query(
            query,
            queryValues
        );
        const total = Number(countResult.rows[0].count);

        const totalPages = Math.ceil(
            total / limitNumber
        );
        res.status(200).json({
            status: "success",
            data: result.rows,
            pagination: {
                page: pageNumber,
                limit: limitNumber,
                total: total,
                totalPages: totalPages
            }
        });

    } catch (error) {
        console.error("Get resource error:", error);

        res.status(500).json({
            status: "error",
            message: "Error fetching resources"
        });
    }
}
async function updateResource(req, res) {
    const { id } = req.params;
    const userId = req.user.id;
    const {
        title,
        description,
        url,
        type,
        chapter_id,
        difficulty,
        thumbnail
    } = req.body;

    try {
        const result = await pool.query(
            `UPDATE resources
            SET title = $1,
                description = $2,
                type = $3,
                chapter_id = $4,
                url = $5,
                difficulty = $6,
                thumbnail = $7
            WHERE id = $8 AND user_id = $9
            RETURNING *`,
            [title, description, type, chapter_id, url, difficulty, thumbnail, id, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                status: "error",
                message: "Resource not found"
            });
        }

        res.status(200).json({
            status: "success",
            message: "Resource updated successfully",
            data: result.rows[0]
        });

    } catch (error) {
        console.error("Update resource error:", error);

        res.status(500).json({
            status: "error",
            message: "Error updating resource"
        });
    }
}

async function deleteResource(req, res) {
    const { id } = req.params;
    const userId = req.user.id;

    try {
        const result = await pool.query(
            "DELETE FROM resources WHERE id = $1 AND user_id = $2 RETURNING *",
            [id, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                status: "error",
                message: "Resource not found"
            });
        }

        res.status(200).json({
            status: "success",
            message: "Resource deleted successfully",
            data: result.rows[0]
        });

    } catch (error) {
        console.error("Delete resource error:", error);

        res.status(500).json({
            status: "error",
            message: "Error deleting resource"
        });
    }
}

module.exports = {
    createResource,
    getResourceById,
    updateResource,
    deleteResource,
    getAllResources
};
