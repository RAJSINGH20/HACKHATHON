import jwt from "jsonwebtoken";

export const requireAdmin = (req, res, next) => {
    const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
    const secret = process.env.JWT_SECRET;

    if (!token || !secret) {
        return res.status(401).json({
            success: false,
            message: "Admin authentication is required",
        });
    }

    try {
        const payload = jwt.verify(token, secret);
        if (payload.role !== "admin" || !payload.sub) {
            return res.status(403).json({
                success: false,
                message: "Admin access is required",
            });
        }

        req.adminId = payload.sub;
        return next();
    } catch {
        return res.status(401).json({
            success: false,
            message: "Admin session is invalid or expired",
        });
    }
};
