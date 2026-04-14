const express = require("express");
const cors = require("cors");
const classifyRouter = require("./routes/classify");
const { HttpError } = require("./lib/errors");

const app = express();

app.use(
  cors({
    origin: "*",
  })
);

app.use(express.json());
app.use("/api", classifyRouter);

app.use((req, res, next) => {
  next(new HttpError(404, "Route not found"));
});

app.use((error, req, res, next) => {
  const statusCode = Number(error.statusCode) || 500;

  // Keep 5xx responses generic and stable.
  const message =
    statusCode >= 500
      ? error.message || "Internal server error"
      : error.message || "Request failed";

  res.status(statusCode).json({
    status: "error",
    message,
  });
});

module.exports = app;
