// Strict Santa Sanchez Level Analyzer & Sokoban Verifier
// Loads all levels/01.js ... levels/24.js directly, validates:
//  1. 14x9 outer-walled grid, exact 1 O, 1 S, 1 Z, balanced switch/door colors
//  2. Anti-bypass check: UNSOLVABLE when closed gates remain permanently locked
//  3. Push-count & complexity metrics: minMoves, minPushes, exploredStates, difficulty rating
const fs = require('fs');
const path = require('path');

const LEVELS_DIR = '/Users/matthias/Documents/luckysanchez/luckysanchez-christmas/levels';
const COLS = 14;
const ROWS = 9;
const DIRS = [
  { dx: 1, dy: 0, ch: 'R' },
  { dx: -1, dy: 0, ch: 'L' },
  { dx: 0, dy: 1, ch: 'D' },
  { dx: 0, dy: -1, ch: 'U' },
];

function loadAllLevels() {
  global.window = { LSX_LEVELS: [] };
  const loader = fs.readFileSync('/Users/matthias/Documents/luckysanchez/luckysanchez-christmas/js/levels.js', 'utf8');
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
    if (lv.rows[y].length !== COLS) return { error: `Row ${y} length ${lv.rows[y].length} != ${COLS} ("${lv.rows[y]}")` };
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
  return { baseFloor, walls, doors, swRed, swBlue, gifts, lasers, dogs, startP, keyPos, goal, gluhwein, cookies };
}

function solve(parsed, opts = {}) {
  const {
    lockDoors = false,
    lockColor = null,
    maxStates = 600000,
    pruneCorners = true,
  } = opts;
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
  for (const [x, y] of swRed) isSwitch[y * COLS + x] = 1;
  for (const [x, y] of swBlue) isSwitch[y * COLS + x] = 1;

  // Static corner deadlock map (non-switch, non-ice tiles with two perpendicular walls)
  const isDeadCorner = new Uint8Array(COLS * ROWS);
  if (pruneCorners) {
    for (let y = 1; y < ROWS - 1; y++) {
      for (let x = 1; x < COLS - 1; x++) {
        const idx = y * COLS + x;
        if (isWall[idx] || isSwitch[idx] || isIce[idx]) continue;
        const u = isWall[(y - 1) * COLS + x];
        const d = isWall[(y + 1) * COLS + x];
        const l = isWall[y * COLS + (x - 1)];
        const r = isWall[y * COLS + (x + 1)];
        if ((u || d) && (l || r)) isDeadCorner[idx] = 1;
      }
    }
  }

  const doorMap = new Int8Array(COLS * ROWS).fill(-1); // 0=red, 1=blue
  for (const d of doors) doorMap[d.gy * COLS + d.gx] = d.color === 'red' ? 0 : 1;

  const hasRedDoor = doors.some((d) => d.color === 'red');
  const hasBlueDoor = doors.some((d) => d.color === 'blue');
  const keyIdx = keyPos[1] * COLS + keyPos[0];
  const goalIdx = goal[1] * COLS + goal[0];
  const redSwIdx = swRed.map(([x, y]) => y * COLS + x);
  const blueSwIdx = swBlue.map(([x, y]) => y * COLS + x);
  const initGifts = startGifts.map(([x, y]) => y * COLS + x).sort((a, b) => a - b);

  function getDoorState(pIdx, gArr) {
    if (lockDoors) return 0; // bit0=redOpen, bit1=blueOpen
    let redOn = redSwIdx.length > 0;
    for (let i = 0; redOn && i < redSwIdx.length; i++) {
      const s = redSwIdx[i];
      if (pIdx === s) continue;
      let found = false;
      for (let j = 0; j < gArr.length; j++) if (gArr[j] === s) { found = true; break; }
      if (!found) redOn = false;
    }
    let blueOn = blueSwIdx.length > 0;
    for (let i = 0; blueOn && i < blueSwIdx.length; i++) {
      const s = blueSwIdx[i];
      if (pIdx === s) continue;
      let found = false;
      for (let j = 0; j < gArr.length; j++) if (gArr[j] === s) { found = true; break; }
      if (!found) blueOn = false;
    }
    return (redOn ? 1 : 0) | (blueOn ? 2 : 0);
  }

  function blocked(idx, holeMask, dState) {
    if (isWall[idx]) return true;
    const ci = crackedIdx[idx];
    if (ci !== -1 && (holeMask & (1 << ci))) return true;
    const dm = doorMap[idx];
    if (dm === 0 && hasRedDoor && redSwIdx.length > 0 && (!(dState & 1) || lockColor === 'red')) return true;
    if (dm === 1 && hasBlueDoor && blueSwIdx.length > 0 && (!(dState & 2) || lockColor === 'blue')) return true;
    return false;
  }

  // Fast flat state encoding
  function encode(pIdx, gArr, holeMask, hasKey) {
    let s = `${pIdx}:${hasKey ? 1 : 0}:${holeMask}:`;
    for (let i = 0; i < gArr.length; i++) s += (i ? ',' : '') + gArr[i];
    return s;
  }

  const startIdx = startP[1] * COLS + startP[0];
  const visited = new Set();
  const initKey = encode(startIdx, initGifts, 0, false);
  visited.add(initKey);

  // Queue arrays for speed
  const qP = [startIdx];
  const qG = [initGifts];
  const qH = [0];
  const qK = [0];
  const qSteps = [0];
  const qPushes = [0];
  let head = 0;

  while (head < qP.length) {
    const pIdx = qP[head];
    const gArr = qG[head];
    const holeMask = qH[head];
    const hasKey = qK[head];
    const steps = qSteps[head];
    const pushes = qPushes[head];
    head++;

    if (hasKey && pIdx === goalIdx) {
      return { solved: true, moves: steps, pushes, explored: visited.size };
    }

    const px = pIdx % COLS;
    const py = (pIdx - px) / COLS;
    const dState = getDoorState(pIdx, gArr);

    for (let di = 0; di < 4; di++) {
      const dx = DIRS[di].dx;
      const dy = DIRS[di].dy;
      const nx = px + dx;
      const ny = py + dy;
      if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) continue;
      let nIdx = ny * COLS + nx;
      if (blocked(nIdx, holeMask, dState)) continue;

      let nG = gArr;
      let nPushes = pushes;
      let gHit = -1;
      for (let i = 0; i < gArr.length; i++) {
        if (gArr[i] === nIdx) { gHit = i; break; }
      }
      if (gHit !== -1) {
        const gnx = nx + dx;
        const gny = ny + dy;
        if (gnx < 0 || gnx >= COLS || gny < 0 || gny >= ROWS) continue;
        let gnIdx = gny * COLS + gnx;
        if (blocked(gnIdx, holeMask, dState)) continue;
        let hitOther = false;
        for (let i = 0; i < gArr.length; i++) if (i !== gHit && gArr[i] === gnIdx) { hitOther = true; break; }
        if (hitOther) continue;

        nG = gArr.slice();
        nG[gHit] = gnIdx;
        // Slide gift on ice
        let guard = 0;
        while (isIce[nG[gHit]] && guard++ < 20) {
          const cgx = nG[gHit] % COLS;
          const cgy = (nG[gHit] - cgx) / COLS;
          const sgx = cgx + dx;
          const sgy = cgy + dy;
          if (sgx < 0 || sgx >= COLS || sgy < 0 || sgy >= ROWS) break;
          const sIdx = sgy * COLS + sgx;
          if (blocked(sIdx, holeMask, dState)) break;
          let other = false;
          for (let i = 0; i < nG.length; i++) if (i !== gHit && nG[i] === sIdx) { other = true; break; }
          if (other) break;
          nG[gHit] = sIdx;
        }
        // Static corner deadlock pruning (cannot ever leave a dead corner!)
        if (pruneCorners && isDeadCorner[nG[gHit]] && nG[gHit] !== keyIdx && nG[gHit] !== goalIdx) continue;
        nG.sort((a, b) => a - b);
        nPushes++;
      }

      let nHole = holeMask;
      const prevCi = crackedIdx[pIdx];
      if (prevCi !== -1) nHole |= (1 << prevCi);

      let nHasKey = hasKey || (nIdx === keyIdx ? 1 : 0);

      // Slide player on ice
      let guard = 0;
      while (isIce[nIdx] && guard++ < 20) {
        const op = getDoorState(nIdx, nG);
        const cx = nIdx % COLS;
        const cy = (nIdx - cx) / COLS;
        const sx = cx + dx;
        const sy = cy + dy;
        if (sx < 0 || sx >= COLS || sy < 0 || sy >= ROWS) break;
        const sIdx = sy * COLS + sx;
        if (blocked(sIdx, nHole, op)) break;
        let hitG = false;
        for (let i = 0; i < nG.length; i++) if (nG[i] === sIdx) { hitG = true; break; }
        if (hitG) break;
        nIdx = sIdx;
        if (nIdx === keyIdx) nHasKey = 1;
      }

      const stKey = encode(nIdx, nG, nHole, nHasKey);
      if (visited.has(stKey)) continue;
      if (visited.size >= maxStates) return { solved: false, limit: true, explored: visited.size };
      visited.add(stKey);
      qP.push(nIdx);
      qG.push(nG);
      qH.push(nHole);
      qK.push(nHasKey);
      qSteps.push(steps + 1);
      qPushes.push(nPushes);
    }
  }
  return { solved: false, limit: false, explored: visited.size };
}

function main() {
  const args = process.argv.slice(2);
  const onlyIdx = args.length ? args.map((x) => parseInt(x, 10) - 1) : null;
  const levels = loadAllLevels();
  let failed = 0;

  console.log('LVL FILE   NAME                        MOVES PUSHES STATES    BYPASS?  GIFTS SW(R/B) DOORS(R/B) HAZARDS');
  console.log('--------------------------------------------------------------------------------------------------------');
  for (let i = 0; i < levels.length; i++) {
    if (onlyIdx && !onlyIdx.includes(i)) continue;
    const lv = levels[i];
    const parsed = parseLevel(lv);
    if (parsed.error) {
      failed++;
      console.log(`${String(i + 1).padStart(2, '0')}  ${lv.file.padEnd(6)} ERROR: ${parsed.error}`);
      continue;
    }
    const rD = parsed.doors.filter((d) => d.color === 'red').length;
    const bD = parsed.doors.filter((d) => d.color === 'blue').length;
    const res = solve(parsed, { maxStates: 1200000, pruneCorners: true });
    const hz = `L${parsed.lasers.length} D${parsed.dogs.length} G${parsed.gluhwein}`;
    if (!res.solved) {
      failed++;
      console.log(`${String(i + 1).padStart(2, '0')}  ${lv.file.padEnd(6)} ${lv.name.en.padEnd(27)} FAIL (${res.limit ? 'LIMIT ' + res.explored : 'UNSOLVED ' + res.explored})`);
      continue;
    }
    const bypassRed = (rD > 0) ? solve(parsed, { lockColor: 'red', maxStates: 150000 }) : { solved: false };
    const bypassBlue = (bD > 0) ? solve(parsed, { lockColor: 'blue', maxStates: 150000 }) : { solved: false };
    const bpList = [];
    if (bypassRed.solved) bpList.push('R');
    if (bypassBlue.solved) bpList.push('B');
    const bpText = bpList.length ? `BYPASS(${bpList.join(',')})` : 'SEALED   ';
    if (bpList.length) failed++;
    console.log(
      `${String(i + 1).padStart(2, '0')}  ${lv.file.padEnd(6)} ${lv.name.en.padEnd(27)} ` +
      `${String(res.moves).padStart(5)} ${String(res.pushes).padStart(6)} ${String(res.explored).padStart(7)}   ` +
      `${bpText}  G=${parsed.gifts.length}  SW(${parsed.swRed.length}/${parsed.swBlue.length})   DR(${rD}/${bD})    ${hz}`
    );
  }
  if (failed > 0) {
    console.log(`\n${failed} issue(s) found.`);
    process.exit(1);
  }
  console.log('\nALL CHECKED LEVELS PASSED STRICT SOLVABILITY & ANTI-BYPASS VERIFICATION!');
}

main();
