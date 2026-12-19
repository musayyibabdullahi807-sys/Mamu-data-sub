const app = require("../server");

module.exports = (req, res) => {
  const originalPath = String(req.query?.__originalPath || "");
  if (!originalPath.startsWith("/api/") || originalPath.includes("?") || originalPath.includes("#")) {
    return res.status(400).json({ success: false, message: "Invalid API path." });
  }

  const routedUrl = new URL(req.url, "http://localhost");
  routedUrl.searchParams.delete("__originalPath");
  req.url = `${originalPath}${routedUrl.search}`;
  return app(req, res);
};
