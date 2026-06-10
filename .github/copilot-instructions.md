# Semble Search Engine — AI Instructions

## Project
Social search engine built on Semble / AT Protocol. Results come from the Semble user network, ranked by who the authenticated user follows. Uses `@semble.so/api` with an API key stored in an HttpOnly cookie.

## Design Context

### Users
AT Protocol tinkerers and people seeking trustworthy search. Not the whole web — a curated web of Semble users whose links carry social provenance. Used at a desk, deliberately, when they want to find something worth reading. Recency and social graph proximity are first-class signals.

### Brand Personality
**Unhurried, principled, well-read.** The feeling of finding a book recommendation from someone whose taste you trust. The product's key promise is *trust through proximity*.

### Aesthetic Direction
Editorial, not utilitarian. Think the contents page of a serious literary journal — spare, unhurried, deliberate typographic choices.

**Explicitly NOT:**
- Google — no pill inputs, no #1a0dab blue links, no f8f9fa buttons
- Social feed — results first; social signal is context, not content
- Dark hacker aesthetic — usable in daylight
- Corporate blue/purple gradient palette

**Typography:**
- Result titles + headings: **Vollkorn** (serif) via `--ff-display`
- UI chrome, labels, metadata: **Fira Sans** via `--ff` (user-switchable)

**Palette:** Deep forest green accent (`oklch(40% 0.16 155)` light / `oklch(68% 0.20 155)` dark). Warm-tinted off-white surfaces. Both light and dark themes via `prefers-color-scheme`.

### Design Principles
1. Social proof is signal, not decoration — people who saved a result are first-class content
2. Earn every pixel — no decorative cards, no icons above headings
3. Recency + trust over click-optimisation — calm presentation, clear provenance
4. Customisable but opinionated — the default is considered, not neutral
5. Both themes are first-class — light is warm and legible, dark is calm and low-strain
