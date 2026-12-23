# Santa Sanchez: Level Format

Each level lives in its own file: `levels/01.js` … `levels/24.js` (`14×9` grid, works on `file://`, local servers, and GitHub Pages without a build step).

## Tile Legend
| Char | Meaning |
|------|---------|
| `X` | Brick wall (outer border must be sealed) |
| `P` | Pine tree (solid obstacle) |
| `-` | Normal village floor |
| `O` | Santa start position (exact 1 per level) |
| `S` | Golden key (exact 1 per level) |
| `Z` | Chimney goal (exact 1 per level) |
| `#` | Pushable gift |
| `I` | Red pressure switch (ALL must be pressed) |
| `L` / `l` | Red candy-cane gate (horizontal / vertical) |
| `R` | Blue pressure switch (ALL must be pressed) |
| `T` / `t` | Blue candy-cane gate (horizontal / vertical) |
| `~` | Black ice (Santa & gifts slide until blocked) |
| `B` | Trapdoor (opens into a pit once left) |
| `*` | Gingerbread cookie (`+1` cookie, `-1` mulled wine) |
| `+` | Mulled wine (`+1` dizzy; shrinks lantern, sways camera, turns night nearly pitch black) |
| `a` / `b` | Fairy-light laser (horizontal / vertical) |
| `H` / `V` | Patrolling watchdog (horizontal / vertical) |

## Testing & Difficulty Analysis
Run the built-in strict solver & anti-bypass checker from `luckysanchez-christmas/`:

```bash
node tools/analyze_levels.js       # Check all 24 levels
node tools/analyze_levels.js 24    # Check only Level 24
```

It verifies:
1. Valid `14×9` outer-walled map with exact `1 O`, `1 S`, `1 Z`.
2. **Anti-bypass (`SEALED`)**: proves the level is **unsolvable** if either the **red** gate(s) OR the **blue** gate(s) remain locked: no color can ever be skipped!
3. **Watchdogs (`DOG`)**: the level is still solvable when gifts and Santa can never enter a dog's tile (`BLOCKED` = a dog makes it impossible).
4. Optimal `MOVES`, required gift `PUSHES`, and `STATES` explored (branching difficulty).
