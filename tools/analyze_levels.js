// Strict Santa Sanchez Logic & Sokoban Level Analyzer
// Measures REAL logical difficulty (NOT just raw move count!):
//  1. Structure: 14x9 sealed outer wall, exact 1 O, 1 S, 1 Z
//  2. Lasers: wall-to-wall anchoring check for all a/b fairy-light runs
//  3. Anti-bypass (SEALED): UNSOLVABLE if either red OR blue gates stay locked
//  4. Watchdogs (DOG): the level must stay solvable when gifts and Santa can never enter
//     the tile a dog stands on. A dog may be on any tile it can reach, so BLOCKED is certain,
//     while OK does not check the exact timing of slipping past the dog.
//  5. Logic metrics:
//     - DENS%  = pushes / moves (tight puzzling vs filler walking)
//     - REG    = YES if optimal solution pushes a gift OFF an already-lit switch (Aha! step)
//     - DUAL   = YES if total switches > gifts (forces dismantling & reusing gifts)
//     - TRAP%  = % of alternative pushes along the solution path that create a DEADLOCK!
//     - LOGIC  = composite 0..100 score + Tier (Tutorial / Easy / Clever / Tricky / Fiendish / Grandmaster)
//
// Usage:
//   node tools/analyze_levels.js       # analyze all 24 levels
//   node tools/analyze_levels.js 24    # analyze only level 24
//   node tools/analyze_levels.js 1 20  # analyze specific levels
const fs = require('fs');
const path = require('path');

const LEVELS_DIR = path.resolve(__dirname, '../levels');
const COLS = 14;
const ROWS = 9;
const DIRS = [
  { dx: 1, dy: 0 },
  { dx: -1, dy: 0 },
  { dx: 0, dy: 1 },
  { dx: 0, dy: -1 },
];

function loadAllLevels() {
  global.window = { LSX_LEVELS: [] };
  const loader = fs.readFileSync(path.resolve(__dirname, '../js/levels.js'), 'utf8');
  eval(loader);
  const files = fs.readdirSync(LEVELS_DIR).filter((f) => /^\d+\.js$/.test(f)).sort();
  for (const f of files) {
    const code = fs.readFileSync(path.join(LEVELS_DIR, f), 'utf8');
    eval(code);
  }
  return global.window.LSX_LEVELS.map((lv, i) => ({ ...lv, file: files[i] }));
}

function parseLevel(lv) {
  if (!lv || !lv.rows || lv.rows.length !== ROWS) {
    return { error: `Row count ${lv && lv.rows ? lv.rows.length : 0} != ${ROWS}` };
  }
  let countO = 0, countS = 0, countZ = 0;
  const baseFloor = Array.from({ length: ROWS }, () => Array(COLS).fill('snow'));
  const walls = new Set();
  const doors = [];
  const swRed = [];
  const swBlue = [];
  const gifts = [];
  const lasers = [];
  const dogs = [];
  let startP = null, keyPos = null, goal = null;
  let gluhwein = 0, cookies = 0;

  for (let y = 0; y < ROWS; y++) {
    if (lv.rows[y].length !== COLS) return { error: `Row ${y} length ${lv.rows[y].length} != ${COLS}` };
    for (let x = 0; x < COLS; x++) {
      const ch = lv.rows[y][x];
      if ((y === 0 || y === ROWS - 1 || x === 0 || x === COLS - 1) && ch !== 'X' && ch !== 'P') {
        return { error: `Open border at (${x},${y}) = '${ch}'` };
      }
      if (ch === 'X' || ch === 'P') walls.add(`${x},${y}`);
      else if (ch === 'O') { countO++; startP = [x, y]; }
      else if (ch === 'S') { countS++; keyPos = [x, y]; }
      else if (ch === 'Z') { countZ++; goal = [x, y]; }
      else if (ch === '#') gifts.push([x, y]);
      else if (ch === 'I') swRed.push([x, y]);
      else if (ch === 'R') swBlue.push([x, y]);
      else if (ch === 'L' || ch === 'l') doors.push({ gx: x, gy: y, color: 'red' });
      else if (ch === 'T' || ch === 't') doors.push({ gx: x, gy: y, color: 'blue' });
      else if (ch === '~') baseFloor[y][x] = 'ice';
      else if (ch === 'B') baseFloor[y][x] = 'cracked';
      else if (ch === 'a' || ch === 'b') lasers.push([x, y, ch]);
      else if (ch === 'H' || ch === 'V') dogs.push([x, y, ch]);
      else if (ch === '+') gluhwein++;
      else if (ch === '*') cookies++;
    }
  }
  if (countO !== 1 || countS !== 1 || countZ !== 1) return { error: `O=${countO} S=${countS} Z=${countZ}` };

  // Check wall-to-wall anchoring for fairy-light lasers
  const isW = (x, y) => x < 0 || y < 0 || y >= ROWS || x >= COLS || walls.has(`${x},${y}`);
  let floatingLasers = 0;
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const ch = lv.rows[y][x];
    if (ch === 'a') {
      let x0 = x; while (x0 > 0 && lv.rows[y][x0 - 1] === 'a') x0--;
      let x1 = x; while (x1 < COLS - 1 && lv.rows[y][x1 + 1] === 'a') x1++;
      if (!isW(x0 - 1, y) || !isW(x1 + 1, y)) floatingLasers++;
    } else if (ch === 'b') {
      let y0 = y; while (y0 > 0 && lv.rows[y0 - 1][x] === 'b') y0--;
      let y1 = y; while (y1 < ROWS - 1 && lv.rows[y1 + 1][x] === 'b') y1++;
      if (!isW(x, y0 - 1) || !isW(x, y1 + 1)) floatingLasers++;
    }
  }

  return {
    baseFloor, walls, doors, swRed, swBlue, gifts, lasers, dogs,
    startP, keyPos, goal, gluhwein, cookies, floatingLasers,
  };
}

function buildEngine(parsed) {
  const { baseFloor, walls, doors, swRed, swBlue, gifts: startGifts, startP, keyPos, goal } = parsed;
  const isWall = new Uint8Array(COLS * ROWS);
  const isIce = new Uint8Array(COLS * ROWS);
  const isSwitch = new Uint8Array(COLS * ROWS);
  const crackedIdx = new Int8Array(COLS * ROWS).fill(-1);
  let cCount = 0;

  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const idx = y * COLS + x;
      if (walls.has(`${x},${y}`)) isWall[idx] = 1;
      if (baseFloor[y][x] === 'ice') isIce[idx] = 1;
      if (baseFloor[y][x] === 'cracked') crackedIdx[idx] = cCount++;
    }
  }
  const redSwIdx = swRed.map(([x, y]) => y * COLS + x);
  const blueSwIdx = swBlue.map(([x, y]) => y * COLS + x);
  for (const s of redSwIdx) isSwitch[s] = 1;
  for (const s of blueSwIdx) isSwitch[s] = 1;

  const isDeadCorner = new Uint8Array(COLS * ROWS);
  for (let y = 1; y < ROWS - 1; y++) {
    for (let x = 1; x < COLS - 1; x++) {
      const idx = y * COLS + x;
      if (isWall[idx] || isSwitch[idx] || isIce[idx]) continue;
      if ((isWall[idx - COLS] || isWall[idx + COLS]) && (isWall[idx - 1] || isWall[idx + 1])) {
        isDeadCorner[idx] = 1;
      }
    }
  }

  const doorMap = new Int8Array(COLS * ROWS).fill(-1);
  for (const d of doors) doorMap[d.gy * COLS + d.gx] = d.color === 'red' ? 0 : 1;

  const hasRedDoor = doors.some((d) => d.color === 'red');
  const hasBlueDoor = doors.some((d) => d.color === 'blue');
  const keyIdx = keyPos[1] * COLS + keyPos[0];
  const goalIdx = goal[1] * COLS + goal[0];
  const startIdx = startP[1] * COLS + startP[0];
  const initGifts = startGifts.map(([x, y]) => y * COLS + x).sort((a, b) => a - b);

  const init = { pIdx: startIdx, gArr: initGifts, holeMask: 0, hasKey: 0 };

  function getDoorState(pIdx, gArr, lockColor) {
    let redOn = redSwIdx.length > 0 && lockColor !== 'red';
    for (let i = 0; redOn && i < redSwIdx.length; i++) {
      const s = redSwIdx[i];
      if (pIdx === s) continue;
      if (!gArr.includes(s)) redOn = false;
    }
    let blueOn = blueSwIdx.length > 0 && lockColor !== 'blue';
    for (let i = 0; blueOn && i < blueSwIdx.length; i++) {
      const s = blueSwIdx[i];
      if (pIdx === s) continue;
      if (!gArr.includes(s)) blueOn = false;
    }
    return (redOn ? 1 : 0) | (blueOn ? 2 : 0);
  }

  function blocked(idx, holeMask, dState) {
    if (isWall[idx]) return true;
    const ci = crackedIdx[idx];
    if (ci !== -1 && (holeMask & (1 << ci))) return true;
    const dm = doorMap[idx];
    if (dm === 0 && hasRedDoor && redSwIdx.length > 0 && !(dState & 1)) return true;
    if (dm === 1 && hasBlueDoor && blueSwIdx.length > 0 && !(dState & 2)) return true;
    return false;
  }

  function stepFrom(pIdx, gArr, holeMask, hasKey, di, lockColor, pruneCorners) {
    const px = pIdx % COLS;
    const py = (pIdx - px) / COLS;
    const dState = getDoorState(pIdx, gArr, lockColor);
    const { dx, dy } = DIRS[di];
    const nx = px + dx;
    const ny = py + dy;
    if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) return null;
    let nIdx = ny * COLS + nx;
    if (blocked(nIdx, holeMask, dState)) return null;

    let nG = gArr;
    let pushed = false;
    let leftSwitch = false;
    const gHit = gArr.indexOf(nIdx);
    if (gHit !== -1) {
      const gnx = nx + dx;
      const gny = ny + dy;
      if (gnx < 0 || gnx >= COLS || gny < 0 || gny >= ROWS) return null;
      const gnIdx = gny * COLS + gnx;
      if (blocked(gnIdx, holeMask, dState) || gArr.includes(gnIdx)) return null;

      if (isSwitch[nIdx]) leftSwitch = true;
      nG = gArr.slice();
      nG[gHit] = gnIdx;
      let guard = 0;
      while (isIce[nG[gHit]] && guard++ < 20) {
        const cgx = nG[gHit] % COLS;
        const cgy = (nG[gHit] - cgx) / COLS;
        const sgx = cgx + dx;
        const sgy = cgy + dy;
        if (sgx < 0 || sgx >= COLS || sgy < 0 || sgy >= ROWS) break;
        const sIdx = sgy * COLS + sgx;
        if (blocked(sIdx, holeMask, dState) || nG.includes(sIdx)) break;
        nG[gHit] = sIdx;
      }
      if (pruneCorners && isDeadCorner[nG[gHit]] && nG[gHit] !== keyIdx && nG[gHit] !== goalIdx) return null;
      nG.sort((a, b) => a - b);
      pushed = true;
    }

    let nHole = holeMask;
    const prevCi = crackedIdx[pIdx];
    if (prevCi !== -1) nHole |= (1 << prevCi);
    let nHasKey = hasKey || (nIdx === keyIdx ? 1 : 0);

    let guard = 0;
    while (isIce[nIdx] && guard++ < 20) {
      const op = getDoorState(nIdx, nG, lockColor);
      const cx = nIdx % COLS;
      const cy = (nIdx - cx) / COLS;
      const sx = cx + dx;
      const sy = cy + dy;
      if (sx < 0 || sx >= COLS || sy < 0 || sy >= ROWS) break;
      const sIdx = sy * COLS + sx;
      if (blocked(sIdx, nHole, op) || nG.includes(sIdx)) break;
      nIdx = sIdx;
      if (nIdx === keyIdx) nHasKey = 1;
    }

    return { pIdx: nIdx, gArr: nG, holeMask: nHole, hasKey: nHasKey, pushed, leftSwitch };
  }

  function encode(pIdx, gArr, holeMask, hasKey) {
    return `${pIdx}:${hasKey}:${holeMask}:${gArr.join(',')}`;
  }

  function solveFrom(initState, opts = {}) {
    const {
      lockColor = null,
      maxStates = 1200000,
      pruneCorners = true,
      tracePath = false,
    } = opts;
    const visited = new Set([encode(initState.pIdx, initState.gArr, initState.holeMask, initState.hasKey)]);
    const qP = [initState.pIdx];
    const qG = [initState.gArr];
    const qH = [initState.holeMask];
    const qK = [initState.hasKey];
    const qSteps = [0];
    const qPushes = [0];
    const qParent = tracePath ? [-1] : null;
    const qDir = tracePath ? [-1] : null;
    const qLeftSw = tracePath ? [false] : null;
    let head = 0;

    while (head < qP.length) {
      const pIdx = qP[head];
      const gArr = qG[head];
      const holeMask = qH[head];
      const hasKey = qK[head];
      const steps = qSteps[head];
      const pushes = qPushes[head];

      if (hasKey && pIdx === goalIdx) {
        let pathStates = null;
        let hasRegression = false;
        if (tracePath) {
          pathStates = [];
          let cur = head;
          while (cur !== -1) {
            if (qLeftSw[cur]) hasRegression = true;
            pathStates.push({
              pIdx: qP[cur], gArr: qG[cur], holeMask: qH[cur], hasKey: qK[cur], chosenDir: qDir[cur],
            });
            cur = qParent[cur];
          }
          pathStates.reverse();
        }
        return { solved: true, moves: steps, pushes, explored: visited.size, hasRegression, pathStates };
      }

      for (let di = 0; di < 4; di++) {
        const next = stepFrom(pIdx, gArr, holeMask, hasKey, di, lockColor, pruneCorners);
        if (!next) continue;
        const stKey = encode(next.pIdx, next.gArr, next.holeMask, next.hasKey);
        if (visited.has(stKey)) continue;
        if (visited.size >= maxStates) return { solved: false, limit: true, explored: visited.size };
        visited.add(stKey);
        qP.push(next.pIdx);
        qG.push(next.gArr);
        qH.push(next.holeMask);
        qK.push(next.hasKey);
        qSteps.push(steps + 1);
        qPushes.push(pushes + (next.pushed ? 1 : 0));
        if (tracePath) {
          qParent.push(head);
          qDir.push(di);
          qLeftSw.push(next.leftSwitch);
        }
      }
      head++;
    }
    return { solved: false, limit: false, explored: visited.size };
  }

  // Same search, but watchdogs block gifts & Santa and can get trapped behind gifts
  function solveWithDogs(dogs, maxStates = 6000000) {
    const axis = dogs.map(([, , ch]) => (ch === 'V' ? COLS : 1));
    const visited = new Set();
    let level = [{ ...init, dogs: dogs.map(([x, y]) => y * COLS + x) }];
    let moves = 0;
    while (level.length > 0) {
      const nextLevel = [];
      for (let h = 0; h < level.length; h++) { // Grows while dogs wander: patrolling costs no move
        const s = level[h];
        const stKey = `${encode(s.pIdx, s.gArr, s.holeMask, s.hasKey)}:${s.dogs.join(',')}`;
        if (visited.has(stKey)) continue;
        if (visited.size >= maxStates) return { solved: false, limit: true };
        visited.add(stKey);
        if (s.hasKey && s.pIdx === goalIdx) return { solved: true, limit: false, moves };

        const dState = getDoorState(s.pIdx, s.gArr, null);
        for (let i = 0; i < s.dogs.length; i++) {
          for (const step of [axis[i], -axis[i]]) {
            const n = s.dogs[i] + step;
            if (blocked(n, s.holeMask, dState) || s.gArr.includes(n) || n === s.pIdx) continue;
            if (n === goalIdx && !s.hasKey) continue;
            const moved = s.dogs.slice();
            moved[i] = n;
            level.push({ ...s, dogs: moved });
          }
        }
        for (let di = 0; di < 4; di++) {
          const n = stepFrom(s.pIdx, s.gArr, s.holeMask, s.hasKey, di, null, true);
          if (!n || s.dogs.includes(n.pIdx) || n.gArr.some((g) => s.dogs.includes(g))) continue;
          nextLevel.push({ pIdx: n.pIdx, gArr: n.gArr, holeMask: n.holeMask, hasKey: n.hasKey, dogs: s.dogs });
        }
      }
      level = nextLevel;
      moves++;
    }
    return { solved: false, limit: false };
  }

  // Measure how deceptive the puzzle is: sample alternative gift pushes along the optimal path
  // and check how many lead directly into a mathematically UNSOLVABLE deadlock!
  function measureTrapRate(pathStates) {
    if (!pathStates || pathStates.length < 2) return { traps: 0, tested: 0, trapPct: 0 };
    let tested = 0;
    let traps = 0;
    const MAX_PROBES = 12;

    for (let i = 0; i < pathStates.length - 1 && tested < MAX_PROBES; i++) {
      const st = pathStates[i];
      const chosen = pathStates[i + 1].chosenDir;
      for (let di = 0; di < 4 && tested < MAX_PROBES; di++) {
        if (di === chosen) continue;
        // Include corner deadlocks here (pruneCorners = false) so real corner traps count!
        const altRaw = stepFrom(st.pIdx, st.gArr, st.holeMask, st.hasKey, di, null, false);
        if (!altRaw || !altRaw.pushed) continue;
        tested++;
        const altPruned = stepFrom(st.pIdx, st.gArr, st.holeMask, st.hasKey, di, null, true);
        if (!altPruned) {
          traps++; // Immediate corner deadlock
        } else {
          const check = solveFrom(altPruned, { maxStates: 60000, pruneCorners: true });
          if (!check.solved && !check.limit) traps++;
        }
      }
    }
    const trapPct = tested > 0 ? Math.round((traps / tested) * 100) : 0;
    return { traps, tested, trapPct };
  }

  return {
    init,
    solveFrom,
    solveWithDogs,
    measureTrapRate,
  };
}

function scoreLogic({ res, trap, parsed, dualUse }) {
  const pushDensity = res.moves > 0 ? res.pushes / res.moves : 0;
  let score = 0;
  // Deadlock trap rate (up to 35 pts)
  score += Math.round((trap.trapPct / 100) * 35);
  // Push density / low filler walking (up to 20 pts, peaks ~0.35+)
  score += Math.min(20, Math.round(pushDensity * 58));
  // Regression / Aha! step taking a gift OFF a lit switch (18 pts!)
  if (res.hasRegression) score += 18;
  // Fewer gifts than switches (forces rebuilding/dual-use, 15 pts!)
  if (dualUse) score += 15;
  // Branching state-space depth (log-scaled, up to 12 pts - NOT raw move count!)
  score += Math.min(12, Math.max(0, Math.round((Math.log10(Math.max(10, res.explored)) - 2) * 3.5)));

  score = Math.min(100, Math.max(0, score));
  const tier =
    score >= 78 ? 'Grandmaster' :
    score >= 64 ? 'Fiendish' :
    score >= 48 ? 'Tricky' :
    score >= 32 ? 'Clever' :
    score >= 18 ? 'Easy' : 'Tutorial';
  return { score, tier, pushDensityPct: Math.round(pushDensity * 100) };
}

function main() {
  const args = process.argv.slice(2);
  const onlyIdx = args.length ? args.map((x) => parseInt(x, 10) - 1) : null;
  const levels = loadAllLevels();
  let failed = 0;

  console.log('LVL FILE   NAME                       MOVES PUSH DENS% TRAP%  REG  DUAL LOGIC  TIER        BYPASS    LASER DOG');
  console.log('-----------------------------------------------------------------------------------------------------------');
  for (let i = 0; i < levels.length; i++) {
    if (onlyIdx && !onlyIdx.includes(i)) continue;
    const lv = levels[i];
    const parsed = parseLevel(lv);
    if (parsed.error) {
      failed++;
      console.log(`${String(i + 1).padStart(2, '0')}  ${lv.file.padEnd(6)} ERROR: ${parsed.error}`);
      continue;
    }

    const eng = buildEngine(parsed);
    const res = eng.solveFrom(eng.init, { maxStates: 1200000, pruneCorners: true, tracePath: true });
    if (!res.solved) {
      failed++;
      console.log(`${String(i + 1).padStart(2, '0')}  ${lv.file.padEnd(6)} ${lv.name.en.padEnd(26)} FAIL (${res.limit ? 'LIMIT ' + res.explored : 'UNSOLVED ' + res.explored})`);
      continue;
    }

    const rD = parsed.doors.filter((d) => d.color === 'red').length;
    const bD = parsed.doors.filter((d) => d.color === 'blue').length;
    const bypassRed = rD > 0 ? eng.solveFrom(eng.init, { lockColor: 'red', maxStates: 150000 }) : { solved: false };
    const bypassBlue = bD > 0 ? eng.solveFrom(eng.init, { lockColor: 'blue', maxStates: 150000 }) : { solved: false };
    const bpList = [];
    if (bypassRed.solved) bpList.push('R');
    if (bypassBlue.solved) bpList.push('B');
    const bpText = bpList.length ? `BYPASS(${bpList.join(',')})` : 'SEALED  ';
    if (bpList.length) failed++;

    const lzText = parsed.floatingLasers > 0 ? `FLOAT(${parsed.floatingLasers})` : 'OK   ';
    if (parsed.floatingLasers > 0) failed++;

    let dogText = '-';
    if (parsed.dogs.length > 0) {
      const withDogs = eng.solveWithDogs(parsed.dogs);
      dogText = withDogs.solved ? `OK (${withDogs.moves})` : withDogs.limit ? 'LIMIT' : 'BLOCKED';
      if (!withDogs.solved) failed++;
    }

    const dualUse = (parsed.swRed.length + parsed.swBlue.length) > parsed.gifts.length;
    const trap = eng.measureTrapRate(res.pathStates);
    const { score, tier, pushDensityPct } = scoreLogic({ res, trap, parsed, dualUse });

    console.log(
      `${String(i + 1).padStart(2, '0')}  ${lv.file.padEnd(6)} ${lv.name.en.padEnd(26)} ` +
      `${String(res.moves).padStart(5)} ${String(res.pushes).padStart(4)} ` +
      `${(pushDensityPct + '%').padStart(5)} ${(trap.trapPct + '%').padStart(5)}  ` +
      `${(res.hasRegression ? 'YES' : 'no ').padEnd(4)} ${(dualUse ? 'YES' : 'no ').padEnd(4)} ` +
      `${String(score).padStart(3)}   ${tier.padEnd(11)} ${bpText}  ${lzText} ${dogText}`
    );
  }
  if (failed > 0) {
    console.log(`\n${failed} issue(s) found.`);
    process.exit(1);
  }
  console.log('\nALL CHECKED LEVELS PASSED LOGIC, ANTI-BYPASS, LASER & WATCHDOG VERIFICATION!');
}

main();
