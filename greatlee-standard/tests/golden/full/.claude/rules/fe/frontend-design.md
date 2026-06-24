---
paths: ["frontend/**"]
---
# Frontend design system (C11)

- DO use Tailwind + shadcn/ui. Generate shadcn components into `src/components/ui/` with the
  shadcn CLI only — DON'T hand-write files there.
- DO use the color tokens (`src/styles/tokens.css`) and typography: body `text-sm`, numbers
  `tabular-nums`. DO design mobile-first.
- DON'T use inline `style` — use utility classes; reach tokens via `bg-[var(--x)]` utilities.
- DO compose conditional classes with `cn()`.

> Reasoning: see `.claude/house-standard.md` (C11).
