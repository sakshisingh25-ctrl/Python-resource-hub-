const pool = require("../config/db");
async function addChapter(req, res) {
  try {
    const { name, description } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Chapter name is required"
      });
    }
    const existingChapter = await pool.query(
      "SELECT id FROM chapters WHERE LOWER(name) = LOWER($1)",
      [name.trim()]
    );

    if (existingChapter.rows.length > 0) {
      return res.status(409).json({
        message: "Chapter already exists"
      });
    }
    const result = await pool.query(
      `INSERT INTO chapters (name, description)
       VALUES ($1, $2)
       RETURNING *`,
      [name.trim(), description?.trim() || null]
    );
    return res.status(201).json({
      message: "Chapter added successfully",
      chapter: result.rows[0]
    });

  } catch (error) {
    console.error("Add chapter error:", error);
    return res.status(500).json({
      message: "Unable to add chapter"
    });
  }
}

async function getChapters(req, res) {
  try {
    const result = await pool.query(
      "SELECT * FROM chapters ORDER BY id ASC"
    );
    return res.status(200).json({
      status: "success",
      data: result.rows
    });
  } catch (error) {
    console.error("Get chapters error:", error);
    return res.status(500).json({
      message: "Unable to fetch chapters"
    });
  }
}
async function getAllChapters(req, res) {
    try {
        const result = await pool.query(
            "SELECT * FROM chapters"
        );
        res.status(200).json({
            status: "success",
            data: result.rows
        });
    } catch (error) {
        console.error("Get chapters error:", error);

        res.status(500).json({
            status: "error",
            message: "Error fetching chapters"
        });
    }
}
async function getChapterById(req, res) {
    const { id } = req.params;
    try {
        const result = await pool.query(
            "SELECT * FROM chapters WHERE id=$1", [id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({
                status: "error",
                message: "Chapter not found"
            });
        }
        res.status(200).json({
            status: "success",
            data: result.rows[0]
        });
    } catch (error) {
        console.error("Get chapter error:", error);

        res.status(500).json({
            status: "error",
            message: "Error fetching chapter"
        });
    }
}
async function createChapter(req, res) {
    const { name, description } = req.body;
    try {
        const data = await pool.query(
            "INSERT INTO chapters (name, description) VALUES ($1, $2) RETURNING *",
            [name, description]
        );
        res.status(201).json({
            message: "Chapter created successfully",
            status: "success",
            data: data.rows[0]
        });
    } catch (err) {
        console.error("Error inserting chapter:", err);
        res.status(500).json({ message: "Error inserting chapter", status: "error" });
    }
}
async function updateChapter(req, res) {
    const { name, description } = req.body;
    try {
        const data = await pool.query(
            "UPDATE chapters SET name=$1, description=$2 WHERE id=$3 RETURNING *",
            [name, description, req.params.id]
        );
        res.status(200).json({
            message: "Chapter updated successfully",
            status: "success",
            data: data.rows[0]
        });
    } catch (err) {
        console.error("Error updating chapter:", err);
        res.status(500).json({ message: "Error updating chapter", status: "error" });
    }
}
async function deleteChapter(req, res) {
    try {
        const data = await pool.query(
            "DELETE FROM chapters WHERE id=$1 RETURNING *",
            [req.params.id]
        );
        if (data.rows.length === 0) {
            return res.status(404).json({
                message: "Chapter not found",
                status: "error"
            });
        }
        res.status(200).json({
            message: "Chapter deleted successfully",
            status: "success",
            data: data.rows[0]
        });
    } catch (err) {
        console.error("Error deleting chapter:", err);
        res.status(500).json({ message: "Error deleting chapter", status: "error" });
    }
}
module.exports = {
    addChapter,
    getChapters,
    getAllChapters,
    getChapterById,
    createChapter,
    updateChapter,
    deleteChapter
};