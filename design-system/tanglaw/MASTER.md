# TANGLAW Design System

## Direction
TANGLAW combines a playful student quest with a calm staff workspace. Both use the PQF royal blue, gold, and red, white surfaces, strong typography, and Filipino illustrated brand assets. Do not use gradients, glass effects, emoji icons, or generic stock illustrations.

## Typography
- Nunito 800/900: student experience, brand wordmarks, page titles, and major calls to action.
- Onest 400–700: staff data, forms, tables, and longer reading.
- Body copy is at least 16px where space permits; supporting text is never below 12px.

## Color
- Royal blue: primary actions, active navigation, links, and focus.
- Gold: XP, rewards, and selected achievements only.
- Red: destructive actions, errors, and urgent conditions.
- Cool light blue-white: page background and selected surfaces.
- All component colors must use semantic tokens from `src/styles.css`.

## Shape and interaction
- Student controls use rounded corners, a thick bottom edge, and a short press-down response.
- Staff surfaces use quieter two-pixel borders and little or no decoration.
- Controls have at least 44px touch targets, visible keyboard focus, disabled feedback, and text alternatives for icon-only actions.
- Motion is brief and purposeful. Never animate layout dimensions; honor reduced-motion preferences.

## Layout
- Student landing: centered content, generous spacing, illustrated navigation, and a fixed phone tab bar with safe-area clearance.
- Staff workspace: desktop sidebar, mobile drawer, clear page headers, readable forms, desktop tables, and phone record cards.
- No page-level horizontal scrolling at 375px or 393px.

## Accessibility
- Text contrast is at least 4.5:1.
- Every input has a persistent label; inline errors sit near the relevant form.
- Status never relies on color alone.
- Navigation, dialogs, and dynamic feedback remain keyboard and screen-reader usable.
