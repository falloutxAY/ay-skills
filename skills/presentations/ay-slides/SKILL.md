---
name: ay-slides
description: Create or revise personal and work slide decks, offline HTML presentations, and editable PowerPoint exports from ay-slides HTML or a slide plan.
---

# Slides

1. **Brief.** Identify the audience, the decision or story, and whether someone will present the deck or send it to readers. Ask only about material gaps. Use the requested sources and assets. Keep work and personal material separate, including notes, which travel inside both files.
2. **Story.** Draft the headlines in sequence. For decisions, lead with the recommendation, show the strongest objection, and end with the ask. For a story, open with a scene. For an explainer, show the change at each step. For a readout, give the finding, evidence and implication. Cut repeated points. A live talk can leave detail in notes; a read-ahead must make sense without them. Use the writing skill if available.
3. **Plan.** Create a JSON file beside the user's approved assets, outside the skill. Start from [example.json](example.json). Use one point per slide and one visual that helps explain it. Preserve units, dates and sources. Mark hypothetical data. Prefer a real photo, screenshot or diagram with alt text to decorative art. Leave the space open if no asset adds meaning. Use the built-in layouts, not custom CSS, card grids, gradients, icon rows or generated filler.
4. **Render.** Use Node 20+ and the absolute path to this skill's `render.cjs`. Default to light, offline HTML. Keep the plan for revisions. For a later PowerPoint request use the HTML itself as input, without executing its scripts. For layout changes edit the original JSON and regenerate both outputs. Never replace an edited PowerPoint without approval.
5. **Inspect.** Render every slide at presentation size. Check for overflow, overlaps, bad crops, tiny labels, wrong values and awkward wraps. Compare the sequence in Overview, check phone reading and dark contrast, and check PDF page count if requested. Split crowded slides rather than shrinking type. For PPTX, open the result in PowerPoint when available, inspect each slide and confirm charts and tables are native. Report anything unverified. Deliver absolute links to the requested outputs.

## Layouts

Each entry in `slides` needs `layout` and `title`. Optional strings: `label` (short running heading on content slides or a cover kicker), `body`, `source` (visible credit), `notes` (speaker only during presentation, accessible to recipients).

- `cover`: Magazine opening. Short serif title, optional subtitle in `body`, optional portrait crop on the left.
- `section`, `statement`, `quote`: a short line and optional context or attribution in `body`.
- `text`: Swiss headline with a required short paragraph in `body`. Use for a recommendation, objection or appendix.
- `number`: Keynote treatment for one significant `value` string including its unit. Explain it in the title. Use sparingly.
- `chart`: horizontal bars for 2-6 comparable nonnegative values. Supply short `labels`, numeric `values`, units in `body` and a `source`. For complex charts use an approved image and disclose that the graphic is static.
- `table`: comparisons, schedules or options. `rows` contains a header and 1-6 rows of 2-4 brief strings per row.
- `flow`: 2-4 short `steps` in order, with optional context in `body`. Use `image` for branching diagrams.
- `image`: uncropped screenshot or diagram beside the takeaway. Put the callout in `body`. `photo`: wide cropped picture above a caption, with required `source`. All pictures need `image` (PNG or JPEG path relative to the plan, within its directory) and `alt`.

## Commands

```powershell
node "$skill\render.cjs" ".\deck.json" ".\deck.html"
node "$skill\render.cjs" ".\deck.html" ".\deck.pptx"
```

Set `$skill` to the directory containing this file. HTML needs no packages. Before the first PowerPoint export, if dependencies are missing, run `npm ci --prefix "$skill" --ignore-scripts`. Add `--dark` to either command only when requested. PowerPoint exports the plan, not browser toggles or arbitrary HTML. Text, bars, flow steps and tables are editable. Pictures remain pictures. Use arrow keys to present, Esc to leave fullscreen, and Print / PDF for a copy without notes.
