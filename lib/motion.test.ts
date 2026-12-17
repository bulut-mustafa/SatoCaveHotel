// Run: node --import tsx --test lib/motion.test.ts
import { test } from "node:test"
import assert from "node:assert/strict"
import { groupLines } from "./motion"

test("groupLines: words on one line share an index", () => {
  assert.deepEqual(groupLines([0, 0, 1, 40, 40, 80]), [0, 0, 0, 1, 1, 2])
})

test("groupLines: empty input", () => {
  assert.deepEqual(groupLines([]), [])
})
