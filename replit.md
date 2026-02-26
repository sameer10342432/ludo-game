# Ludo Royale - Ludo Board Game

## Overview
A Ludo-style board game built with Expo React Native. Features local multiplayer (2-4 players), AI opponents with difficulty levels, full Ludo rules, player profiles with XP progression, and a Ludo King–style premium mobile game aesthetic with bright vibrant colors, glossy 3D elements, and clean sharp visuals.

## Recent Changes
- 2026-02-26: Fixed server stability — setsid wrapper keeps server alive independently; added service worker for offline caching; rebuilt static web bundle
- 2026-02-26: Complete Ludo King reference match — bright blue/indigo background (#3B5BDB→#4C6EF5→#5C7CFA), clean white board surface, solid bright saturated home bases (red #e74c3c, green #2ecc71, yellow #f1c40f, blue #3498db), white rounded inner squares in home bases, pure white path cells with thin grey borders (#D0D0D0), clean 4-color center triangles, glossy 3D plastic pawns, white dice with bold black dots, gold-bordered player avatars, gold glow on active player card
- 2026-02-25: Premium UI upgrade — SVG gradients, 3D glossy pawns, glassmorphism player cards
- 2026-02-24: Fixed token movement — HOME_ENTRY_POSITIONS corrected (red:50, green:11, yellow:24, blue:37)
- 2026-02-24: Initial build complete - all screens, game engine, UI components
- 2026-02-24: Added /status endpoint to Express backend for health checks

## Project Architecture

### Frontend (Expo React Native)
- `app/_layout.tsx` - Root layout with stack navigation, font loading, providers
- `app/index.tsx` - Home dashboard with game mode selection
- `app/setup.tsx` - Game setup screen (player count, AI difficulty, names)
- `app/game.tsx` - Main game screen with board, dice, player panels
- `app/profile.tsx` - Player profile with stats, XP, achievements

### Components
- `components/game/Board.tsx` - SVG-based Ludo board with solid bright home bases, white inner squares, clean white path grid, 4-color center triangles, 3D glossy pawns
- `components/game/Dice.tsx` - White dice with bold black dots, top-shine strip, 3D roll animation
- `components/game/PlayerPanel.tsx` - Player status panels showing tokens/scores

### Game Engine
- `constants/board.ts` - Board layout, paths, safe zones, home paths. PATH MATH: getStepsToHomeEntry()=50, getMaxSteps()=56. HOME_ENTRY_POSITIONS: red:50, green:11, yellow:24, blue:37
- `constants/colors.ts` - Bright blue/indigo background (#3B5BDB→#4C6EF5→#5C7CFA), gold accents, white board surface
- `lib/gameLogic.ts` - Dice rolling, token movement, AI strategy, kill detection
- `lib/storage.ts` - AsyncStorage utilities for profiles and stats
- `contexts/GameContext.tsx` - Game state management with React Context

### Backend (Express)
- `server/index.ts` - Express server on port 5000, serves landing page + API
- `server/routes.ts` - API route registration

### Workflows
- `Start application` - Runs `bash scripts/serve-wrapper.sh` which uses `setsid` to launch `node scripts/serve-static.js` in a separate session. The server survives workflow process kills.
- Static build: `npx expo export -p web` outputs to `dist/` — after rebuilding, re-add service worker (dist/sw.js) and SW registration to dist/index.html
- Service worker (dist/sw.js) caches all assets for offline resilience
- `.replit` has auto-generated `Project` meta-workflow (runButton) that manages lifecycle

### Design System (Ludo King Style)
- Background: Bright blue/indigo gradient (#3B5BDB → #4C6EF5 → #5C7CFA)
- Board surface: Clean white (#FFFFFF → #F5F5F5) with thin grey border (#C0C0C0)
- Home bases: Solid bright color with slight gradient (light → main), white rounded inner square
- Path cells: Pure white, thin grey (#D0D0D0) borders, sharp grid
- Center: 4 solid-color triangles (no ornaments)
- Gold accents: #FFD700 primary, #FFE94D light, #D4A800 dark
- Font: Outfit (Google Fonts)
- Player colors: Red #e74c3c, Green #2ecc71, Yellow #f1c40f, Blue #3498db
- SVG gradient IDs: unique per component (hb-{color}, pw-{color}, df-{size}-{state}, mg-{value}-{active})
- Dice: White body with light gradient, bold black (#1A1A1A) dots, subtle shadow
- Tokens: 3D glossy plastic pawn shape with head/body gradient, white specular highlight, dark base shadow
- Player cards: Semi-transparent with gold border on avatar, gold glow border for active player

### Critical Notes
- `BOARD_WIDTH = Math.min(SCREEN_WIDTH - 8, 400)`, `CS = BOARD_WIDTH / 15`, `TOKEN_SIZE = CS * 0.82`
- Token animation: `STEP_MS = 115ms`, tokens are Animated.View over SVG
- `@expo/vector-icons` NEVER renders on Android — emoji and SVG ONLY
- `inset` shorthand NOT supported in React Native — use top/left/right/bottom separately
- Do NOT spread `key` prop into JSX components
- Kill detection must skip tokens with stepsFromStart > stepsToHomeEntry

## User Preferences
- Ludo King reference style: bright, vibrant, clean, sharp
- Solid saturated colors (NOT muted/beige/dull)
- 3D glossy plastic tokens and dice
- White board with thin grey grid lines
- Gold-bordered player avatars
- No flat design, no neumorphism, no soft blurry edges
