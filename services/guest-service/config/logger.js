const winston = require("winston");

const LOG_LEVEL = process.env.LOG_LEVEL || "http";

const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4
};

const colors = {
  error: "red",
  warn: "yellow",
  info: "green",
  http: "magenta",
  debug: "white"
};

winston.addColors(colors);

const consoleFormat = winston.format.combine(
  winston.format.timestamp({
    format: "YYYY-MM-DD HH:mm:ss:ms"
  }),
  winston.format.colorize({ all: true }),
  winston.format.printf(
    ({ timestamp, level, message }) =>
      `${timestamp} ${level}: ${message}`
  )
);

const fileFormat = winston.format.combine(
  winston.format.timestamp({
    format: "YYYY-MM-DD HH:mm:ss:ms"
  }),
  winston.format.uncolorize(),
  winston.format.json()
);

const logger = winston.createLogger({
  level: LOG_LEVEL,
  levels,
  transports: [
    new winston.transports.Console({
      format: consoleFormat
    }),

    new winston.transports.File({
      filename: "logs/error.log",
      level: "error",
      format: fileFormat
    }),

    new winston.transports.File({
      filename: "logs/combined.log",
      format: fileFormat
    })
  ]
});

logger.defaultMeta = {
  service: "guest-service"
};

module.exports = logger;
