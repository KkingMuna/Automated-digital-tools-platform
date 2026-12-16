const fs = require("node:fs");
const { tools } = require("./core");
const examples = {
  split:
    "총액과 인원을 입력하세요. 1만 원을 세 명이 나누면 한 명은 3,334원, 두 명은 3,333원을 내면 됩니다.",
  loan: "원금과 연이율, 일수를 입력하세요. 100만 원을 연 5%로 365일 맡기면 세전 단리 이자는 5만 원입니다.",
  text: "문장을 붙여 넣어 길이를 확인하세요. ‘가 나’는 공백 포함 3자, 제외 2자이며 UTF-8로 7바이트입니다.",
  work: "출퇴근 시각과 휴게 분을 입력하세요. 밤 10시부터 다음 날 새벽 2시까지 30분을 쉬었다면 실근무는 3시간 30분입니다.",
  guest:
    "가상 이름과 금액, 식권 수를 입력하고 장부에 추가하세요. 5만 원과 10만 원을 한 건씩 넣으면 합계는 15만 원입니다. 창을 닫기 전에 CSV로 저장하세요.",
  budget:
    "전체 예산과 항목별 비용을 입력하세요. 예산 2천만 원에서 1,650만 원을 쓰면 350만 원이 남습니다.",
};
fs.mkdirSync("dist", { recursive: true });
for (const file of ["core.js", "app.js", "timesheet.csv", "wedding.csv"])
  fs.copyFileSync(file, "dist/" + file);
const links = tools
  .map(
    ([id, , , title]) =>
      `<a target="_blank" rel="noopener" href="${id}.html">${title}</a>`,
  )
  .join(" · ");
const home = fs
  .readFileSync("index.html", "utf8")
  .replace(
    "<!-- links -->",
    `<nav aria-label="개별 도구"><h2>도구별 사용법과 예시 (새 탭)</h2>${links}</nav>`,
  );
fs.writeFileSync("dist/index.html", home);
for (const [id, , , title, desc] of tools) {
  const page = home
    .replace("<body>", `<body data-tool-id="${id}">`)
    .replace(
      /<title>.*?<\/title>/,
      `<title>${title} 사용법과 예시 | AllTools</title>`,
    )
    .replace(
      /name="description"\s+content="[^"]*"/,
      `name="description" content="${title} · ${desc}. ${examples[id]}"`,
    )
    .replace(
      /<h1>[\s\S]*?<p class="muted">/,
      `<h1>${title}</h1><p>${examples[id]}</p><p class="muted">`,
    );
  fs.writeFileSync("dist/" + id + ".html", page);
}
