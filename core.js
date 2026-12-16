const tools = [
  [
    "split",
    "life",
    "01 / 생활",
    "더치페이 계산기",
    "원 단위까지 정확하게 비용 나누기",
  ],
  [
    "loan",
    "life",
    "02 / 생활",
    "단순 이자 계산기",
    "원금과 기간을 입력해 단리 이자 확인",
  ],
  [
    "text",
    "work",
    "03 / 업무",
    "글자 수 계산기",
    "공백 포함·제외, UTF-8 바이트 확인",
  ],
  [
    "work",
    "work",
    "04 / 업무",
    "근무시간 계산기",
    "자정을 넘는 근무와 휴게시간 계산",
  ],
  [
    "guest",
    "wedding",
    "05 / 결혼",
    "축의금 장부",
    "하객·축의금·식권 관리 및 CSV 저장",
  ],
  [
    "budget",
    "wedding",
    "06 / 결혼",
    "결혼 예산 계산기",
    "항목별 지출 및 예산 잔액 확인",
  ],
];
function csvCell(v) {
  let s = String(v);
  if (typeof v === "string" && /^[\s\uFEFF]*[=+\-@\t\r\n]/u.test(s))
    s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}
const number = (
  raw,
  { int = false, min = 0, max = Number.MAX_SAFE_INTEGER } = {},
) => {
  let n = Number(raw);
  if (
    raw.trim() === "" ||
    !Number.isFinite(n) ||
    n < min ||
    n > max ||
    (int && !Number.isSafeInteger(n))
  )
    throw Error("입력값 범위를 확인해 주세요.");
  return n;
};

const money = (raw) => number(raw, { int: true, max: 1e12 });
function split(amount, people) {
  const a = money(amount),
    n = number(people, { int: true, min: 1, max: 1e6 });
  return { a, n, q: Math.floor(a / n), r: a % n };
}
function interest(principal, rate, days) {
  const a = money(principal),
    r = number(rate, { max: 1000 }),
    d = number(days, { int: true, max: 36500 });
  return { a, i: Math.round((((a * r) / 100) * d) / 365) };
}
function count(s) {
  return {
    all: [...s].length,
    compact: [...s.replace(/\s/gu, "")].length,
    bytes: new TextEncoder().encode(s).length,
  };
}
function minutes(start, end, rest) {
  function time(s) {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(s))
      throw Error("시간을 입력해 주세요.");
    const [h, m] = s.split(":").map(Number);
    return h * 60 + m;
  }
  const duration = (time(end) - time(start) + 1440) % 1440;
  const pause = number(rest, { int: true, max: 1440 });
  if (pause > duration) throw Error("휴게시간이 전체 시간보다 길 수 없습니다.");
  return duration - pause;
}
function budget(raw, items) {
  return { total: money(raw), sum: items.reduce((a, x) => a + money(x), 0) };
}
function ledger(rows) {
  return rows.reduce(
    (sum, row) => ({
      amount: sum.amount + row.amount,
      adults: sum.adults + row.adults,
      children: sum.children + row.children,
    }),
    { amount: 0, adults: 0, children: 0 },
  );
}
if (typeof module !== "undefined")
  module.exports = {
    tools,
    split,
    interest,
    count,
    minutes,
    budget,
    ledger,
    csvCell,
  };
