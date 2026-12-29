/**
 * Pure TypeScript ISO/IEC 18004 QR Code Matrix Generator (Byte mode, versions 1–10, ECC L/M/Q/H).
 * No DOM or external dependencies — renders crisply on NSH `<Canvas>`.
 */

import { memoize } from "./memoize";

export type QRErrorLevel = "L" | "M" | "Q" | "H";

// GF(256) log/exp tables with primitive polynomial 0x11d
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i += 1) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree: number): Uint8Array {
  let g = new Uint8Array([1]);
  for (let i = 0; i < degree; i += 1) {
    const next = new Uint8Array(g.length + 1);
    for (let j = 0; j < g.length; j += 1) {
      next[j] ^= g[j];
      next[j + 1] ^= gfMul(g[j], GF_EXP[i]);
    }
    g = next;
  }
  return g;
}

function rsEncode(data: Uint8Array, ecCount: number): Uint8Array {
  const gen = rsGeneratorPoly(ecCount);
  const res = new Uint8Array(ecCount);
  for (let i = 0; i < data.length; i += 1) {
    const factor = data[i] ^ res[0];
    res.copyWithin(0, 1);
    res[ecCount - 1] = 0;
    for (let j = 0; j < ecCount; j += 1) {
      res[j] ^= gfMul(gen[j + 1], factor);
    }
  }
  return res;
}

// [totalDataBytes, ecBytesPerBlock, numBlocksGroup1, dataBytesGroup1, numBlocksGroup2, dataBytesGroup2]
type VersionSpec = [number, number, number, number, number, number];

// Versions 1..10 tables for L, M, Q, H
const VERSION_SPECS: Record<QRErrorLevel, VersionSpec[]> = {
  L: [
    [19, 7, 1, 19, 0, 0],
    [34, 10, 1, 34, 0, 0],
    [55, 15, 1, 55, 0, 0],
    [80, 20, 1, 80, 0, 0],
    [108, 26, 1, 108, 0, 0],
    [136, 18, 2, 68, 0, 0],
    [156, 20, 2, 78, 0, 0],
    [194, 24, 2, 97, 0, 0],
    [232, 30, 2, 116, 0, 0],
    [274, 18, 2, 68, 2, 69],
  ],
  M: [
    [16, 10, 1, 16, 0, 0],
    [28, 16, 1, 28, 0, 0],
    [44, 26, 1, 44, 0, 0],
    [64, 18, 2, 32, 0, 0],
    [86, 24, 2, 43, 0, 0],
    [108, 16, 4, 27, 0, 0],
    [124, 18, 4, 31, 0, 0],
    [154, 22, 2, 38, 2, 39],
    [182, 22, 3, 36, 2, 37],
    [216, 26, 4, 43, 1, 44],
  ],
  Q: [
    [13, 13, 1, 13, 0, 0],
    [22, 22, 1, 22, 0, 0],
    [34, 18, 2, 17, 0, 0],
    [48, 26, 2, 24, 0, 0],
    [62, 18, 2, 15, 2, 16],
    [76, 24, 4, 19, 0, 0],
    [88, 18, 2, 14, 4, 15],
    [110, 22, 4, 18, 2, 19],
    [132, 20, 4, 16, 4, 17],
    [154, 24, 6, 19, 2, 20],
  ],
  H: [
    [9, 17, 1, 9, 0, 0],
    [16, 28, 1, 16, 0, 0],
    [26, 22, 2, 13, 0, 0],
    [36, 16, 4, 9, 0, 0],
    [46, 22, 2, 11, 2, 12],
    [60, 28, 4, 15, 0, 0],
    [66, 26, 4, 13, 1, 14],
    [86, 26, 4, 14, 2, 15],
    [100, 24, 4, 12, 4, 13],
    [122, 28, 6, 15, 2, 16],
  ],
};

const ALIGNMENT_POS: number[][] = [
  [],
  [6, 18],
  [6, 22],
  [6, 26],
  [6, 30],
  [6, 34],
  [6, 22, 38],
  [6, 24, 42],
  [6, 26, 46],
  [6, 28, 50],
];

const ECC_BITS: Record<QRErrorLevel, number> = { L: 1, M: 0, Q: 3, H: 2 };

function encodeUtf8(str: string): Uint8Array {
  const bytes: number[] = [];
  for (let i = 0; i < str.length; i += 1) {
    let code = str.charCodeAt(i);
    if (code < 0x80) {
      bytes.push(code);
    } else if (code < 0x800) {
      bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    } else if (code >= 0xd800 && code <= 0xdbff && i + 1 < str.length) {
      const next = str.charCodeAt(i + 1);
      code = 0x10000 + (((code & 0x3ff) << 10) | (next & 0x3ff));
      i += 1;
      bytes.push(
        0xf0 | (code >> 18),
        0x80 | ((code >> 12) & 0x3f),
        0x80 | ((code >> 6) & 0x3f),
        0x80 | (code & 0x3f),
      );
    } else {
      bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    }
  }
  return new Uint8Array(bytes);
}

function getBCHDigit(val: number): number {
  let d = 0;
  let v = val;
  while (v !== 0) { d += 1; v >>>= 1; }
  return d;
}

function formatBits(ecLevel: QRErrorLevel, mask: number): number {
  const data = (ECC_BITS[ecLevel] << 3) | mask;
  let rem = data << 10;
  const poly = 0x537;
  while (getBCHDigit(rem) - getBCHDigit(poly) >= 0) {
    rem ^= poly << (getBCHDigit(rem) - getBCHDigit(poly));
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function versionBits(version: number): number {
  let rem = version << 12;
  const poly = 0x1f25;
  while (getBCHDigit(rem) - getBCHDigit(poly) >= 0) {
    rem ^= poly << (getBCHDigit(rem) - getBCHDigit(poly));
  }
  return (version << 12) | rem;
}

function maskCondition(mask: number, r: number, c: number): boolean {
  switch (mask) {
    case 0: return (r + c) % 2 === 0;
    case 1: return r % 2 === 0;
    case 2: return c % 3 === 0;
    case 3: return (r + c) % 3 === 0;
    case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    default: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
  }
}

function generateQRMatrixRaw(text: string, level: QRErrorLevel): boolean[][] {
  const payload = encodeUtf8(text || "https://nsh.dev");
  const specs = VERSION_SPECS[level];
  let version = 1;
  while (version <= 10) {
    const countBits = version < 10 ? 8 : 16;
    const needed = Math.ceil((4 + countBits + payload.length * 8) / 8);
    if (needed <= specs[version - 1][0]) break;
    version += 1;
  }
  if (version > 10) version = 10;

  const [totalData, ecPerBlock, b1, d1, b2, d2] = specs[version - 1];
  const countBits = version < 10 ? 8 : 16;

  // Build bit buffer (byte mode = 0100)
  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i -= 1) bits.push((val >>> i) & 1);
  };
  const maxBytes = Math.min(payload.length, totalData - (version < 10 ? 2 : 3));
  pushBits(0b0100, 4);
  pushBits(maxBytes, countBits);
  for (let i = 0; i < maxBytes; i += 1) pushBits(payload[i], 8);
  const totalDataBits = totalData * 8;
  for (let i = 0; i < 4 && bits.length < totalDataBits; i += 1) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const dataBytes = new Uint8Array(totalData);
  let byteIdx = 0;
  for (let i = 0; i < bits.length && byteIdx < totalData; i += 8) {
    let b = 0;
    for (let j = 0; j < 8; j += 1) b = (b << 1) | (bits[i + j] ?? 0);
    dataBytes[byteIdx++] = b;
  }
  const padBytes = [0xec, 0x11];
  let padIdx = 0;
  while (byteIdx < totalData) {
    dataBytes[byteIdx++] = padBytes[padIdx % 2];
    padIdx += 1;
  }

  // Split into RS blocks & interleave
  const dataBlocks: Uint8Array[] = [];
  const ecBlocks: Uint8Array[] = [];
  let offset = 0;
  for (let i = 0; i < b1; i += 1) {
    const blk = dataBytes.slice(offset, offset + d1);
    offset += d1;
    dataBlocks.push(blk);
    ecBlocks.push(rsEncode(blk, ecPerBlock));
  }
  for (let i = 0; i < b2; i += 1) {
    const blk = dataBytes.slice(offset, offset + d2);
    offset += d2;
    dataBlocks.push(blk);
    ecBlocks.push(rsEncode(blk, ecPerBlock));
  }

  const finalBits: number[] = [];
  const maxD = Math.max(d1, d2);
  for (let i = 0; i < maxD; i += 1) {
    for (const blk of dataBlocks) {
      if (i < blk.length) {
        for (let k = 7; k >= 0; k -= 1) finalBits.push((blk[i] >>> k) & 1);
      }
    }
  }
  for (let i = 0; i < ecPerBlock; i += 1) {
    for (const blk of ecBlocks) {
      for (let k = 7; k >= 0; k -= 1) finalBits.push((blk[i] >>> k) & 1);
    }
  }

  const size = 17 + version * 4;
  const grid: Array<Array<number>> = Array.from({ length: size }, () => Array(size).fill(-1));
  const reserved: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  const setModule = (r: number, c: number, val: boolean, isRes = true) => {
    if (r < 0 || c < 0 || r >= size || c >= size) return;
    grid[r][c] = val ? 1 : 0;
    if (isRes) reserved[r][c] = true;
  };

  const placeFinder = (r0: number, c0: number) => {
    for (let r = -1; r <= 7; r += 1) {
      for (let c = -1; c <= 7; c += 1) {
        const dark =
          r >= 0 && r <= 6 && c >= 0 && c <= 6 &&
          (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
        setModule(r0 + r, c0 + c, dark);
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i += 1) {
    setModule(6, i, i % 2 === 0);
    setModule(i, 6, i % 2 === 0);
  }

  // Alignment patterns
  const pos = ALIGNMENT_POS[version - 1];
  for (const r of pos) {
    for (const c of pos) {
      if ((r < 9 && c < 9) || (r < 9 && c > size - 10) || (r > size - 10 && c < 9)) continue;
      for (let dr = -2; dr <= 2; dr += 1) {
        for (let dc = -2; dc <= 2; dc += 1) {
          const dark = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
          setModule(r + dr, c + dc, dark);
        }
      }
    }
  }

  // Reserve format info + dark module
  for (let i = 0; i < 9; i += 1) {
    if (!reserved[8][i]) setModule(8, i, false);
    if (!reserved[i][8]) setModule(i, 8, false);
  }
  for (let i = 0; i < 8; i += 1) {
    setModule(8, size - 1 - i, false);
    setModule(size - 1 - i, 8, false);
  }
  setModule(size - 8, 8, true);

  // Version info for >= 7
  if (version >= 7) {
    const vb = versionBits(version);
    for (let i = 0; i < 18; i += 1) {
      const bit = ((vb >>> i) & 1) === 1;
      const a = Math.floor(i / 3);
      const b = size - 11 + (i % 3);
      setModule(a, b, bit);
      setModule(b, a, bit);
    }
  }

  // Place data bits in zig-zag columns
  let bitIdx = 0;
  let upward = true;
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col -= 1;
    for (let step = 0; step < size; step += 1) {
      const r = upward ? size - 1 - step : step;
      for (let dc = 0; dc < 2; dc += 1) {
        const c = col - dc;
        if (!reserved[r][c]) {
          grid[r][c] = bitIdx < finalBits.length ? finalBits[bitIdx] : 0;
          bitIdx += 1;
        }
      }
    }
    upward = !upward;
  }

  // Evaluate mask penalty for masks 0..7 and pick lowest
  let bestMask = 0;
  let bestPenalty = Infinity;
  let bestMatrix: boolean[][] = [];

  for (let mask = 0; mask < 8; mask += 1) {
    const mat: boolean[][] = Array.from({ length: size }, (_, r) =>
      Array.from({ length: size }, (_, c) => {
        const v = grid[r][c] === 1;
        return reserved[r][c] ? v : v !== maskCondition(mask, r, c);
      }),
    );
    const fb = formatBits(level, mask);
    for (let i = 0; i < 15; i += 1) {
      const bit = ((fb >>> i) & 1) === 1;
      if (i < 6) mat[i][8] = bit;
      else if (i < 8) mat[i + 1][8] = bit;
      else mat[size - 15 + i][8] = bit;

      if (i < 8) mat[8][size - i - 1] = bit;
      else if (i < 9) mat[8][15 - i] = bit;
      else mat[8][14 - i] = bit;
    }

    // Rule 1 penalty (runs >= 5) + dark balance
    let penalty = 0;
    let darkCount = 0;
    for (let r = 0; r < size; r += 1) {
      let run = 1;
      for (let c = 0; c < size; c += 1) {
        if (mat[r][c]) darkCount += 1;
        if (c > 0) {
          if (mat[r][c] === mat[r][c - 1]) run += 1;
          else {
            if (run >= 5) penalty += run - 2;
            run = 1;
          }
        }
      }
      if (run >= 5) penalty += run - 2;
    }
    for (let c = 0; c < size; c += 1) {
      let run = 1;
      for (let r = 1; r < size; r += 1) {
        if (mat[r][c] === mat[r - 1][c]) run += 1;
        else {
          if (run >= 5) penalty += run - 2;
          run = 1;
        }
      }
      if (run >= 5) penalty += run - 2;
    }
    const percent = (darkCount * 100) / (size * size);
    penalty += Math.floor(Math.abs(percent - 50) / 5) * 10;

    if (penalty < bestPenalty) {
      bestPenalty = penalty;
      bestMask = mask;
      bestMatrix = mat;
    }
  }

  void bestMask;
  return bestMatrix;
}

const memoizedQRMatrix = memoize(
  (text: string, level: QRErrorLevel) => generateQRMatrixRaw(text, level),
  { maxSize: 32 },
);

export function generateQRMatrix(text: string, level: QRErrorLevel = "M"): boolean[][] {
  return memoizedQRMatrix(text || "https://nsh.dev", level);
}
