export class StorageError extends Error {
  constructor(message: string, public readonly causeError?: unknown) {
    super(message);
    this.name = 'StorageError';
  }
}

export class MigrationError extends Error {
  constructor(message: string, public readonly causeError?: unknown) {
    super(message);
    this.name = 'MigrationError';
  }
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export type AsyncStatus = 'idle' | 'loading' | 'ready' | 'error';

export type Result<T, E = Error> =
  | { ok: true; value: T }
  | { ok: false; error: E };
