// post-economy.js — every priced decision in the yard, in one place.
// The three wooden signs on the cover read exactly these numbers.

export const PRICES = {
  bank:  { letters: 6,  seenPct: 0,  keepDollars: 180 },
  carry: { letters: 12, seenPct: 18, keepDollars: 360, caught: 'lose all' },
  wait:  { gustSeconds: 2.6, tollDollars: 20 },
  toss:  { costDollars: 15, ghostSeconds: 6 },
  crank: { costDollars: 10 },
  slit:  { seenPct: 18, closedSeenPct: 0, openSeconds: 3.4 },
};

export const SIGN_TEXT = {
  bank: '1 BANK 6 · seen 0% · keep $180',
  carry: '2 CARRY 12 · seen 18% · $360 · caught = lose all',
  wait: '3 WAIT gust 2.6s · toll −$20',
};

// Apply a decision to the purse; returns the new purse and a plain-words note.
export function applyDecision(purse, choice) {
  if (choice === 'bank') return { purse: purse + PRICES.bank.keepDollars, note: 'banked 6, kept $180' };
  if (choice === 'carry') return { purse: purse + PRICES.carry.keepDollars, note: 'carrying 12 for $360' };
  if (choice === 'wait') return { purse: purse - PRICES.wait.tollDollars, note: 'waited for the gust, toll −$20' };
  if (choice === 'toss') return { purse: purse - PRICES.toss.costDollars, note: 'tossed a chalk sack, −$15' };
  if (choice === 'crank') return { purse: purse - PRICES.crank.costDollars, note: 'cranked the bellows, −$10' };
  return { purse, note: 'no decision' };
}

// Medal grade shown on the EXIT gate itself after a clean posting.
export function medalFor({ seen, heard, seconds, parSeconds }) {
  if (!seen && !heard && seconds <= parSeconds) return 'GOLD · unseen';
  if (!seen) return 'SILVER · unseen';
  return 'BRONZE · posted';
}
