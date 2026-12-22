
const jwt = require("jsonwebtoken");

function verifyStudent(req, res, next) {

    const token = req.cookies.studentToken;

    if (!token) {
        return res.status(401).json({
            message: "Please login as a student first."
        });
    }

    try {

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        if (decoded.role !== "student") {
            return res.status(403).json({
                message: "Student access required."
            });
        }

        req.student = decoded;

        next();

    } catch (error) {

        return res.status(401).json({
            message: "Invalid or expired student session."
        });

    }

}

module.exports = verifyStudent;
