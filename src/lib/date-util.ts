import { format } from 'date-fns';

/**
 * Converts a date string (YYYY-MM-DD) to ISO 8601 LocalDateTime format.
 * Example: "2026-02-01" → "2026-02-01T00:00:00"
 */
export const toLocalDateTime = (dateString: string): string => {
  return `${dateString}T00:00:00`;
};

/**
 * Gets current date as ISO LocalDateTime (for default values).
 */
export const currentLocalDateTime = (): string => {
  return format(new Date(), "yyyy-MM-dd'T'HH:mm:ss");
};