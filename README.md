# Jacobs Golfspill

A browser-based mini golf challenge built with HTML5 canvas and vanilla JavaScript.

## Play
- Open `index.html` in a modern browser (no build or installs).
- Click and drag from the ball to aim; release to shoot. The dashed guide shows direction and power.
- Finish each hole in as few strokes as possible.

## Obstacles and rules
- Rocks bounce the ball and bleed speed.
- Water resets the current level.
- Sand patches add extra friction.
- The ball sinks when it is near the hole and moving slowly.

## Levels
1. Niva 1: Oppvarming - simple warm-up.
2. Niva 2: Steinen - one rock in the fairway.
3. Niva 3: Labyrinten - rocks plus a water hazard.
4. Niva 4: Mesterskapet - tighter layout with rocks and sand.
5. Niva 5: Bonus! - mirrored rocks with water in the middle.

## UI and feedback
- Stroke counter (left) and level indicator (right) on the canvas.
- Win overlay with stroke total; click to advance or restart after the final hole.
- Water overlay prompts a quick retry.

## Code map
- `index.html` - Canvas setup and instructions box.
- `style.css` - Playful green theme and layout.
- `game.js` - Level data, drawing, physics/collision, and mouse input.

## Tuning tips
- Edit the `levels` array in `game.js` to add or tweak courses.
- Adjust `ball.friction` or the `forceMultiplier` in the mouseup handler to change difficulty.
- Canvas size lives in `index.html` (800x600); update CSS if you resize it.
