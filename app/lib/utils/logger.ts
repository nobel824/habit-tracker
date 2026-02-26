import { nanoid } from 'nanoid';

export type LogLevel = 'info' | 'warn' | 'error' | 'debug';

export interface LogContext {
  request_id?: string;
  user_id?: string;
  route?: string;
  latency?: number;
  status?: number;
  [key: string]: unknown;
}

class Logger {
  log(level: LogLevel, message: string, context: LogContext = {}) {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level,
      message,
      ...context,
    };

    // In production, send to monitoring service (e.g., Sentry, Datadog)
    // For now, structured console output
    if (level === 'error') {
      console.error(JSON.stringify(logEntry));
    } else {
      console.log(JSON.stringify(logEntry));
    }
  }

  info(message: string, context?: LogContext) {
    this.log('info', message, context);
  }

  warn(message: string, context?: LogContext) {
    this.log('warn', message, context);
  }

  error(message: string, context?: LogContext) {
    this.log('error', message, context);
  }

  debug(message: string, context?: LogContext) {
    if (process.env.NODE_ENV === 'development') {
      this.log('debug', message, context);
    }
  }
}

export const logger = new Logger();

export function generateRequestId(): string {
  return nanoid(16);
}
