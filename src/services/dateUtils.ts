/**
 * Date utilities for parsing natural language dates
 */

import * as chrono from 'chrono-node';

/**
 * Parse a date from various formats
 * Supports ISO strings, natural language, and Date objects
 *
 * @param input - Date string (ISO or natural language) or Date object
 * @returns Date object or null if invalid
 */
export function parseDate(input: string | Date | null | undefined): Date | null {
  if (!input) {
    return null;
  }

  // If already a Date object, return it
  if (input instanceof Date) {
    return isNaN(input.getTime()) ? null : input;
  }

  // Try parsing as ISO string first
  const isoDate = new Date(input);
  if (!isNaN(isoDate.getTime())) {
    return isoDate;
  }

  // Try natural language parsing with chrono-node
  const parsed = chrono.parseDate(input);
  if (parsed) {
    return parsed;
  }

  return null;
}

/**
 * Convert a Date to AppleScript date string format
 * AppleScript format: "Monday, January 15, 2025 at 2:00:00 PM"
 */
export function toAppleScriptDate(date: Date): string {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const dayName = days[date.getDay()];
  const monthName = months[date.getMonth()];
  const day = date.getDate();
  const year = date.getFullYear();

  let hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();
  const ampm = hours >= 12 ? 'PM' : 'AM';

  hours = hours % 12;
  hours = hours ? hours : 12; // 0 should be 12

  const minutesStr = minutes.toString().padStart(2, '0');
  const secondsStr = seconds.toString().padStart(2, '0');

  return `${dayName}, ${monthName} ${day}, ${year} at ${hours}:${minutesStr}:${secondsStr} ${ampm}`;
}

/**
 * Convert a Date to AppleScript all-day date string format
 * AppleScript format: "Monday, January 15, 2025"
 */
export function toAppleScriptAllDayDate(date: Date): string {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const dayName = days[date.getDay()];
  const monthName = months[date.getMonth()];
  const day = date.getDate();
  const year = date.getFullYear();

  return `${dayName}, ${monthName} ${day}, ${year}`;
}

/**
 * Map priority string to AppleScript priority number
 */
export function mapPriority(priority: number | 'none' | 'high' | 'medium' | 'low'): number {
  if (typeof priority === 'number') {
    return Math.max(0, Math.min(9, priority));
  }

  switch (priority) {
    case 'high':
      return 1;
    case 'medium':
      return 5;
    case 'low':
      return 9;
    case 'none':
    default:
      return 0;
  }
}

/**
 * Map AppleScript priority number to user-friendly string
 */
export function priorityToString(priority: number): string {
  if (priority === 0) return 'none';
  if (priority >= 1 && priority <= 4) return 'high';
  if (priority === 5) return 'medium';
  if (priority >= 6 && priority <= 9) return 'low';
  return 'none';
}
