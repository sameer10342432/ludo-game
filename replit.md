# Ludo Royale - Ludo Board Game

## Overview
A Ludo-style board game built with Expo React Native. Features local multiplayer (2-4 players), AI opponents with difficulty levels, full Ludo rules, player profiles with XP progression, and a premium mobile game aesthetic with 3D visuals.

## Recent Changes
- 2026-02-26: Major Ludo King-style visual upgrade — brighter saturated player colors (red #E53935, green #2E9E50, yellow #F9CE22, blue #1E88E5), deeper purple background (#080018→#160840→#2C0A6E), enhanced 3D glossy pawns with radial gloss overlays and body shine stripes, embossed dice dots with dip gradients, stronger home base gradients with inner glow, more vibrant center piece with per-triangle gradients, deeper board shadows, stronger glassmorphism on player cards with gold glow for active player, board edge gradient for raised look
- 2026-02-25: Premium UI upgrade — warm cream board with SVG gradients/depth, 3D glossy pawns with gradient fills and specular highlights, white glossy dice with dark dots and top-shine strip, glassmorphism player cards with glow borders, deeper purple background gradient, all SVG gradient IDs made unique per component to prevent ID conflicts
- 2026-02-24: Fixed token movement — HOME_ENTRY_POSITIONS corrected (red:50, green:11, yellow:24, blue:37), straight entry transitions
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
- `components/game/Board.tsx` - SVG-based Ludo board with gradient home bases, glossy center piece, 3D pawns with gradient fills, warm cream surface
- `components/game/Dice.tsx` - White glossy dice with dark dots, top-shine strip, 3D roll animation, unique SVG gradient IDs per instance
- `components/game/PlayerPanel.tsx` - Player status panels showing tokens/scores

### Game Engine
- `constants/board.ts` - Board layout, paths, safe zones, home paths. PATH MATH: getStepsToHomeEntry()=50, getMaxSteps()=56. HOME_ENTRY_POSITIONS: red:50, green:11, yellow:24, blue:37
- `constants/colors.ts` - Deep purple background (#0A0020→#1E0650→#3A0D80), gold accents, warm board colors
- `lib/gameLogic.ts` - Dice rolling, token movement, AI strategy, kill detection
- `lib/storage.ts` - AsyncStorage utilities for profiles and stats
- `contexts/GameContext.tsx` - Game state management with React Context

### Backend (Express)
- `server/index.ts` - Express server on port 5000, serves landing page + API
- `server/routes.ts` - API route registration

### Workflows
- `Start Backend` - Express server on port 5000 (working)
- `Start Frontend` - Expo Metro dev server on port 8081

### Design System
- Background: Deep purple gradient (#080018 → #160840 → #2C0A6E)
- Board surface: Warm cream gradient (#F5EBD9 → #EDE0CA → #E0D2B8) on gradient edge (#B89868 → #8A7050)
- Gold accents: #FFD700 primary, #FFE94D light, #D4A800 dark
- Font: Outfit (Google Fonts)
- Player colors: Red #E53935, Green #2E9E50, Yellow #F9CE22, Blue #1E88E5
- All SVG gradients use unique IDs per component (hb-{color}, hc-{color}, pw-{color}, df-{size}-{state}, mg-{value}-{active})
- Board cells: soft rounded tiles with subtle shadows and top-shine highlights
- Dice: White glossy (active) / dark (inactive), premium shine strip for 3D effect
- Player cards: Glassmorphism with soft shadows, animated glow border for active player

### Critical Notes
- `BOARD_WIDTH = Math.min(SCREEN_WIDTH - 8, 400)`, `CS = BOARD_WIDTH / 15`, `TOKEN_SIZE = CS * 0.82`
- Token animation: `STEP_MS = 115ms`, tokens are Animated.View over SVG
- `@expo/vector-icons` NEVER renders on Android — emoji and SVG ONLY
- `inset` shorthand NOT supported in React Native — use top/left/right/bottom separately
- Do NOT spread `key` prop into JSX components
- Kill detection must skip tokens with stepsFromStart > stepsToHomeEntry

## User Preferences
- Premium mobile game aesthetic (Ludo King style)
- Soft gradients, subtle shadows, glossy elements, smooth animations
- 3D-looking tokens and dice
- Glassmorphism UI panels
- No flat design
