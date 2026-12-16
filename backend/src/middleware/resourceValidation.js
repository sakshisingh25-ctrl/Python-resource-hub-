
const { body, param, validationResult } = require("express-validator");
const checkValidation = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            status: "error",
            message: "Validation failed",
            errors: errors.array().map(error => ({
                field: error.path,
                message: error.msg
            }))
        });
    }

    next();
};
const validateResource = [
    body("title")
        .trim()
        .notEmpty().withMessage("Title is required")
        .isLength({ min: 3, max: 150 })
        .withMessage("Title must be between 3 and 150 characters"),

    body("description")
        .optional()
        .trim()
        .isLength({ max: 1000 })
        .withMessage("Description cannot exceed 1000 characters"),

    body("url")
        .trim()
        .notEmpty().withMessage("URL is required")
        .isURL().withMessage("Enter a valid URL"),

    body("type")
        .trim()
        .notEmpty().withMessage("Resource type is required")
        .isIn(["Video", "PDF", "Notes", "Practice", "Course"])
        .withMessage("Invalid resource type"),

    body("chapter_id")
        .notEmpty().withMessage("Chapter ID is required")
        .isInt({ min: 1 })
        .withMessage("Chapter ID must be a positive integer"),

    body("difficulty")
        .optional({ values: "falsy" })
        .isIn(["Beginner", "Intermediate", "Advanced"])
        .withMessage("Invalid difficulty level"),

    body("thumbnail")
        .optional({ values: "falsy" })
        .isURL()
        .withMessage("Thumbnail must be a valid URL"),

    checkValidation
];
const validateResourceId = [
    param("id")
        .isInt({ min: 1 })
        .withMessage("Resource ID must be a positive integer"),

    checkValidation
];

module.exports = {
    validateResource,
    validateResourceId
};
