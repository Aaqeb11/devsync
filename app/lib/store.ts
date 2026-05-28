// This is our ephemeral in-memory store.
// It holds data temporarily while the Next.js server is running.
// Since we don't have a database, we map a user's phone number to their summaries.
// Format: { "+1234567890": "Summary 1 text... Summary 2 text..." }

export const callContextStore = new Map<string, string>();
