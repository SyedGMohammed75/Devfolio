# Project memory

## Product intent & audience

- Personal developer portfolio ("Devfolio", renamed from "Syed Gaffar") with a homepage (`index.html`, hero + footer) and an archive page (`projects.html`).
- Showcases exactly 6 featured projects on index and 18 archive projects on projects.html; includes Services ("Stage The Focus" grid), Experience/About cards, FLIP Details dialog (index), and a Highlights accordion (projects.html).

## Brand personality & voice

- Technical, polished, restrained; follows a strict "no invented additions" policy — changes must come from the connected 21st.dev MCP components, with explicit skip reporting when unavailable.

## Visual design & UX direction

- Scarlet Snow light/dark theme with glassmorphism; typography: Noto Serif, Inter, JetBrains Mono.
- Hard constraint: no gradients anywhere; Spotlight Card / Card Spotlight may use only the minimal spotlight mask strictly required from their MCP implementations.
- Spiral/helix gallery on projects.html: scroll-driven 3D rotation, responsive depth/spacing, filter/search-aware tile navigation (hidden target cards must be revealed before scrolling to them).
- Theme toggle: fluid thumb slide, spring squish, smooth sun/moon blur crossfade; theme change uses a circular/liquid reveal originating from the toggle position; respects `prefers-reduced-motion`.
- Theme colors come from existing tokens (e.g. `--background`), never hardcoded values.
- Interactive feedback stays within the ~400ms Doherty threshold; smooth ease of blur/opacity/scale/border on hover-in and hover-out (no snapping/jitter) for `.stage-grid` cards.
- Spotlight Card applies to Featured/Archive project cards; Card Spotlight applies to Services and Experience/About glass cards.
- Footer features a Liquid Heart; dither burst effect fully removed (`ditherBurst()`, BAYER matrix, `.dither-burst` styles).

## Decisions, constraints & rationale

- Components used from 21st.dev MCP: Helix Scroll Gallery #53852 (spiral fix), Spotlight Card #47560 (project cards), Card Spotlight #986 (service/experience cards), Theme Switch #50199 (toggle animation), Circular Theme Reveal #35718 (theme transition).
- A liquid-heart component was unavailable in the connected MCP and was skipped; existing heart kept minus dither burst — do not improvise replacements for unavailable MCP components.
- All copy (projects, resume) must remain unchanged; no extra sections beyond requested ones.

## Open questions & assumptions

- The footer heart's liquid feel is only partially satisfied (no dither, but not replaced); a suitable MCP liquid-heart component may be revisited if it becomes available.