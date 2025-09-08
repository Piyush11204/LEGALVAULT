const winston = require('winston');

// Configure Winston logger
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
});

// Add console transport for development
if (process.env.NODE_ENV !== 'production') {
  logger.add(
    new winston.transports.Console({
      format: winston.format.simple(),
    })
  );
}

// Log methods
function info(message, meta = {}) {
  logger.info(message, meta);
}

function error(message, meta = {}) {
  logger.error(message, meta);
}

function warn(message, meta = {}) {
  logger.warn(message, meta);
}

function debug(message, meta = {}) {
  logger.debug(message, meta);
}

module.exports = {
  info,
  error,
  warn,
  debug,
};

