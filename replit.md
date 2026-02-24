# Dice Royale - Ludo Board Game

## Overview
A Ludo-style board game built with Expo React Native. Features local multiplayer (2-4 players), AI opponents with difficulty levels, full Ludo rules, player profiles with XP progression, and a premium dark + gold themed UI.

## Recent Changes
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
- `components/game/Board.tsx` - SVG-based Ludo board with 4 colored zones
- `components/game/Dice.tsx` - Animated dice with haptic feedback
- `components/game/PlayerPanel.tsx` - Player status panels showing tokens/scores

### Game Engine
- `constants/board.ts` - Board layout, paths, safe zones, home paths
- `constants/colors.ts` - Dark + gold color scheme (#0A0A1A bg, #D4AF37 gold)
- `lib/gameLogic.ts` - Dice rolling, token movement, AI strategy, kill detection
- `lib/storage.ts` - AsyncStorage utilities for profiles and stats
- `contexts/GameContext.tsx` - Game state management with React Context

### Backend (Express)
- `server/index.ts` - Express server on port 5000, serves landing page + API
- `server/routes.ts` - API route registration

### Workflows
- `Start Backend` - Express server on port 5000 (working)
- `Start Frontend` - Expo Metro dev server on port 8081

### Design
- Dark theme: Background #0A0A1A, Surface #1A1A2E
- Gold accents: Primary #D4AF37, Light #F4E4A0
- Font: Outfit (Google Fonts)
- Player colors: Red #E74C3C, Blue #3498DB, Green #2ECC71, Yellow #F1C40F

## User Preferences
- Premium dark + gold aesthetic
- Ludo board game with complete rules implementation
- AI opponents with configurable difficulty
