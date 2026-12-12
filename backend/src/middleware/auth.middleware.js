function authenticate(req, res, next) {
    return res.status(501).json({
        message: "Not implemented"
    });
}

function requireAdmin(req, res, next) {
    return res.status(501).json({
        message: "Not implemented"
    });
}

module.exports = { authenticate, requireAdmin };