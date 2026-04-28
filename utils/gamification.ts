import type { JournalEntry } from '../types';

export const calculateStreak = (entries: JournalEntry[]): number => {
  if (entries.length === 0) return 0;

  const entryDates = [
    ...new Set(
      entries.map(entry => new Date(entry.date).toDateString())
    ),
  ].map(dateString => new Date(dateString));

  entryDates.sort((a, b) => b.getTime() - a.getTime());

  if (entryDates.length === 0) return 0;
  
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const lastEntryDate = entryDates[0];
  let streak = 0;

  // Check if latest entry is today or yesterday to start the streak count
  if (
    lastEntryDate.toDateString() === today.toDateString() ||
    lastEntryDate.toDateString() === yesterday.toDateString()
  ) {
    streak = 1;
    for (let i = 0; i < entryDates.length - 1; i++) {
      const currentEntryDate = entryDates[i];
      const previousEntryDate = entryDates[i + 1];
      
      const expectedPreviousDate = new Date(currentEntryDate);
      expectedPreviousDate.setDate(currentEntryDate.getDate() - 1);

      if (expectedPreviousDate.toDateString() === previousEntryDate.toDateString()) {
        streak++;
      } else {
        break; // Streak is broken
      }
    }
  }

  return streak;
};
