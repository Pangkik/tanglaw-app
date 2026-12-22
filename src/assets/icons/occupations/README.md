# Occupation field icons

64 icons for TANGLAW 2.0: 8 sectors, 46 industries and 10 "type of work" groups (the PSOC major groups).
`manifest.json` is the list. `group` is `sector`, `industry` or `type-of-work`.
Show learners `name` and `description`. `officialName` is the PSOC name, for matching data and citing the source.
Animation jobs go under `digital-art-animation`, even when their source label says "Animation & Game Development".

`software-development`, `electronics-semiconductors` and `contact-center-bpm` are copies of `icon-laptop.png`, `icon-chip.png` and `icon-headset.png`. `retail-wholesale` and `land-transport` are copies of `icon-sarisari.png` and `icon-jeepney.png`.

## Use

```tsx
import fields from '@/assets/icons/occupations/manifest.json';
const icons = import.meta.glob<string>('@/assets/icons/occupations/*.png', { eager: true, import: 'default' });
const src = (id: string) => icons[`/src/assets/icons/occupations/${id}.png`];
```

- Next to the field name, use `alt=""` so screen readers do not say it twice. Use the manifest `alt` only when the icon stands alone.
- In dark mode, put the icon on a light tile (`bg-tg-card`, radius 0.75rem). Clay blue is about 2.8:1 on the dark background, below the 3:1 that WCAG 2.2 AA asks for. On the tile it passes.
- 24 px is the smallest size, always with the name beside it.

## Words

Write `description` to the learner as "you": what they do, then two or three jobs they know. Two sentences at most, no jargon.

## Style

| Rule | Value |
|---|---|
| Format | 256 x 256 PNG, transparent background, under 100 KB |
| Look | Glossy rounded 3D clay, same as `src/assets/icon-*.png`. No outlines, text or ground shadow |
| Light | From the upper left |
| Size | Longest side about 170 to 236 px, centered |
| Blue | Main color, about `#0843E6` in the clay (brand token `--tg-blue`) |
| Gold | Highlights, about `#FDBD06` in the clay (brand token `--tg-gold`) |
| Red | Small accent only, about `#F22130`, up to 10% of the object. Many icons have none |
| Other colors | White or pale blue for paper and glass; natural colors only for food |
| Idea | One object a Grade 12 learner in the Philippines knows |

Do not use logos, the national flag, the government seal, real people, or icons copied or traced from another platform.

## Add an icon

1. Pick one object and check that no icon here already uses it.
2. Make it in the same style. The industry icons are 3D models rendered with Blender, which is free. For an image generator, start from: "single [object], glossy rounded 3D clay, royal blue with gold details, soft light from the upper left, no text, no ground shadow, transparent background". Attach two icons from this folder as style references.
3. Trim it, center it on a 256 x 256 transparent canvas, and save it as `<id>.png` in kebab-case.
4. Look at it at 24 px on white and on dark. If you cannot name the object, simplify it.
5. Add its entry to `manifest.json`.
