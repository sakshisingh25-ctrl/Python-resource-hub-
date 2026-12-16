const { body,param,validationResult } = require("express-validator");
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
const chapterValidation = [
    body("name")
        .trim()
        .notEmpty().withMessage("Chapter name is required")
        .isLength({ min: 3, max: 100 })
        .withMessage("Chapter name must be between 3 and 100 characters"),  
    body("description")
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage("Description cannot exceed 500 characters"),
    checkValidation
];   
const validateChapterId = [
    param("id")
        .isInt({ min: 1 })
        .withMessage("Chapter ID must be a positive integer"),

    checkValidation
];
module.exports = {
    chapterValidation,
    validateChapterId
};