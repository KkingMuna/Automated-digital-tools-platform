const test = require("node:test");
const assert = require("node:assert/strict");
const c = require("../core");
test("원 단위 분배", () => {
  for (let a = 0; a < 100; a++)
    for (let n = 1; n < 20; n++) {
      const { q, r } = c.split(String(a), String(n));
      assert.equal(q * n + r, a);
      assert.ok(r >= 0 && r < n);
    }
});
test("단리 반올림", () => assert.equal(c.interest("100", "2.5", "365").i, 3));
test("문자와 바이트", () =>
  assert.deepEqual(c.count("가 🙂"), { all: 3, compact: 2, bytes: 8 }));
test("야간과 동일 시각", () => {
  assert.equal(c.minutes("22:00", "02:00", "30"), 210);
  assert.equal(c.minutes("09:00", "09:00", "0"), 0);
});
test("예산 초과", () =>
  assert.deepEqual(c.budget("10", ["7", "4"]), { total: 10, sum: 11 }));
test("장부 합산", () =>
  assert.deepEqual(
    c.ledger([
      { amount: 1, adults: 1, children: 0 },
      { amount: 2, adults: 1, children: 1 },
    ]),
    { amount: 3, adults: 2, children: 1 },
  ));
test("입력 오류", () => {
  for (const x of ["", "-1", "0", "1.2", "Infinity", "1000001"])
    assert.throws(() => c.split("10", x));
  assert.throws(() => c.minutes("24:00", "01:00", "0"));
  assert.throws(() => c.minutes("10:00", "11:00", "61"));
  assert.throws(() => c.interest("1", "-1", "2"));
  assert.throws(() => c.budget("0", [""]));
});
test("CSV 수식 및 따옴표", () => {
  for (const x of ["=", "+", "-", "@", "\t", "\r", "\n"])
    assert.ok(c.csvCell(" " + x + "1").startsWith("\"'"));
  assert.equal(c.csvCell('a,"b"'), '"a,""b"""');
});
