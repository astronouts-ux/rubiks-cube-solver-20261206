// Whole-cube reorientation for the two-phase solver, via facelet coordinates.
// A rotation relabels the cube's faces; the two-phase subgroup is tied to the
// U/D axis, so the three rotations below (identity, U->F, U->L) put each of the
// three opposite-face pairs on that axis and give the search three different
// subgroups to work in. A move found in the rotated frame maps back to the
// original frame by the inverse face relabelling (same length, same direction).
// Coordinates verified against cube.mjs's corner/edge facelet tables, and every
// mapped-back solution is checked against the unrotated cube before use.

const FACES = 'URFDLB';

// Coordinates of facelet (face f, row r, col c), index = 9*f + 3*r + c.
// x toward R, y toward U, z toward F; rows/cols as the face is seen from outside.
function coords(f, r, c) {
  switch (f) {
    case 0: return [c - 1, 1, r - 1];   // U
    case 1: return [1, 1 - r, 1 - c];   // R
    case 2: return [c - 1, 1 - r, 1];   // F
    case 3: return [c - 1, -1, 1 - r];  // D
    case 4: return [-1, 1 - r, c - 1];  // L
    case 5: return [1 - c, 1 - r, -1];  // B
  }
}
const NORMALS = [[0, 1, 0], [1, 0, 0], [0, 0, 1], [0, -1, 0], [-1, 0, 0], [0, 0, -1]];
const key = ([x, y, z]) => `${x},${y},${z}`;
const key2 = (p, n) => `${key(p)}|${key(n)}`;
const indexOf = new Map();
for (let f = 0; f < 6; f++) for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++)
  indexOf.set(key2(coords(f, r, c), NORMALS[f]), 9 * f + 3 * r + c);
const normalToFace = new Map(NORMALS.map((n, i) => [key(n), i]));

// rot: [x, y, z] -> [x', y', z']
function makeRotation(rot) {
  const perm = new Int8Array(54);    // perm[i] = new index of the sticker at i
  const faceMap = new Int8Array(6);  // faceMap[old face] = face its stickers move to
  for (let i = 0; i < 54; i++) {
    const f = (i / 9) | 0, rem = i % 9, r = (rem / 3) | 0, c = rem % 3;
    perm[i] = indexOf.get(key2(rot(coords(f, r, c)), rot(NORMALS[f])));
  }
  for (let f = 0; f < 6; f++) faceMap[f] = normalToFace.get(key(rot(NORMALS[f])));
  return { perm, faceMap };
}

export const ROTATIONS = {
  I: makeRotation(([x, y, z]) => [x, y, z]),
  Rx: makeRotation(([x, y, z]) => [x, -z, y]),  // U->F axis
  Rz: makeRotation(([x, y, z]) => [-y, x, z]),  // U->L axis
};

// Rotate a facelet string into the standard frame (centres match their faces).
export function rotateFacelets(s, rot) {
  const out = new Array(54);
  for (let i = 0; i < 54; i++) out[rot.perm[i]] = FACES[rot.faceMap[FACES.indexOf(s[i])]];
  return out.join('');
}

// Map a move number from the rotated frame back to the original frame.
export function unrotateMove(m, rot) {
  const face = (m / 3) | 0, pow = m % 3;
  let f = -1;
  for (let i = 0; i < 6; i++) if (rot.faceMap[i] === face) { f = i; break; }
  return f * 3 + pow;
}
export function unrotateMoves(moves, rot) { return moves.map((m) => unrotateMove(m, rot)); }
