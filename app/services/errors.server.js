/**
 * Base custom error class for the application.
 */
export class AppError extends Error {
  constructor(message) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Thrown when an interaction with the Google API fails (e.g. rate limit, auth, 500).
 */
export class GoogleApiError extends AppError {
  constructor(message, originalError = null) {
    super(message);
    this.originalError = originalError;
  }
}

/**
 * Thrown when an interaction with the Shopify API fails.
 */
export class ShopifyApiError extends AppError {
  constructor(message, originalError = null) {
    super(message);
    this.originalError = originalError;
  }
}

/**
 * Thrown when product data fails validation rules before syncing.
 */
export class ValidationError extends AppError {
  constructor(message, details = null) {
    super(message);
    this.details = details;
  }
}
