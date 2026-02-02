import pino from "pino";

const pinoInstance = pino({
  level: process.env.LOG_LEVEL || "info",
  transport: process.env.NODE_ENV !== "production" 
    ? { target: "pino-pretty", options: { colorize: true } } 
    : undefined,
});

export const logger = {
  info: pinoInstance.info.bind(pinoInstance),
  error: pinoInstance.error.bind(pinoInstance),
  warn: pinoInstance.warn.bind(pinoInstance),
  debug: pinoInstance.debug.bind(pinoInstance),
};