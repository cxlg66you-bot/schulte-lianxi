import { buildWordChain, isValidChain, WORD_POOL, WORD_CHAIN_SIZE, findWordChain } from "../js/word-chain.js";

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

assert(WORD_CHAIN_SIZE === WORD_POOL.length, "size mismatch");
assert(WORD_POOL.length >= 81, `pool too small: ${WORD_POOL.length}`);
assert(WORD_POOL.every((w) => w.length === 2), "non 2-char words present: " + WORD_POOL.filter((w) => w.length !== 2).slice(0, 8).join(","));
assert(new Set(WORD_POOL).size === WORD_POOL.length, "duplicate words in pool");

const sizes = [9, 16, 25, 36, 49, 64, 81];
const rounds = 40;
let failures = 0;
const uniqueBoards = new Set();
for (const n of sizes) {
  let ok = 0;
  for (let i = 0; i < rounds; i++) {
    const chain = buildWordChain(n);
    const valid = isValidChain(chain) && chain.length === n;
    if (valid) {
      ok += 1;
      uniqueBoards.add(chain.join("|"));
    } else {
      failures += 1;
      console.error("invalid", n, i, chain && chain.length, chain && chain.slice(0, 6));
    }
  }
  console.log(`size ${n}: ${ok}/${rounds} valid`);
}

// uniqueness of next start among remaining
function nextUnique(chain) {
  for (let i = 0; i < chain.length - 1; i++) {
    const need = chain[i][chain[i].length - 1];
    const rest = chain.slice(i + 1);
    const starts = rest.filter((w) => w[0] === need);
    if (starts.length !== 1) return { i, need, starts };
  }
  return null;
}

let uniqueOk = 0;
for (let i = 0; i < 30; i++) {
  const chain = buildWordChain(81);
  const clash = nextUnique(chain);
  if (clash) {
    console.error("non-unique next", clash);
    failures += 1;
  } else uniqueOk += 1;
}
console.log(`unique-next 81: ${uniqueOk}/30`);
console.log("pool", WORD_CHAIN_SIZE, "distinct boards in size tests", uniqueBoards.size);
if (failures) process.exit(1);
console.log("all word-chain tests passed");
