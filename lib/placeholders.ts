// Fun, non-technical prompts for the search box — the "personal web" feeling.
export const SEARCH_PHRASES = [
  'What’s worth keeping?',
  'Find something a friend would love',
  'What did your people save this week?',
  'Rediscover a link you forgot',
  'Recipes, essays, rabbit holes…',
  'What’s good on the small web?',
  'Search for your next favourite read',
  'Wander the personal web',
  'Find the good stuff',
  'What are people quietly saving?',
  'Search beyond the algorithm',
  'A library built by people you trust',
  'Look up something delightful',
  'What’s caught your people’s eye?',
  'Go down a good rabbit hole',
]

export const DEFAULT_PLACEHOLDER = 'Search Semble'

let cached: string | undefined
/** A random phrase, chosen once per page load (stable across client navigations). */
export function clientPhrase(): string {
  return (cached ??= SEARCH_PHRASES[Math.floor(Math.random() * SEARCH_PHRASES.length)])
}
