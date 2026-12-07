import 'server-only';

export function confirmedAttendanceCount(capacity: number, available: unknown): number | null {
  if (
    !Number.isSafeInteger(capacity) ||
    capacity < 1 ||
    typeof available !== 'number' ||
    !Number.isSafeInteger(available) ||
    available < 0 ||
    available > capacity
  ) {
    return null;
  }

  // The public availability RPC subtracts only confirmed registrations.
  return capacity - available;
}
