"use strict";

const $ = (id) => document.getElementById(id),
  fmt = (n) => n.toLocaleString("ko-KR"),
  won = (n) => fmt(n) + "원";
let active = "split",
  filter = "all",
  guests = [];
const field = (id, label, val = "", type = "number", attrs = "") =>
  `<label for="${id}">${label}<input id="${id}" type="${type}" value="${val}" ${attrs}></label>`;
const result = () =>
  '<div class="result" id="result" role="status" aria-live="polite"></div>';
const value = (id) => $(id).value,
  num = (id, opts) => number(value(id), opts);
const out = (s) => {
  $("result").textContent = s;
  $("result").classList.remove("error");
};
const run = (fn) => {
  try {
    fn();
  } catch (e) {
    $("result").textContent = e.message;
    $("result").classList.add("error");
  }
};
const drawTiles = () => {
  $("tiles").replaceChildren();
  for (const [id, cat, tag, title, desc] of tools) {
    if (filter !== "all" && cat !== filter) continue;
    let b = document.createElement("button");
    b.className = "tile";
    b.dataset.tool = id;
    b.setAttribute("aria-pressed", String(id === active));
    b.innerHTML = `<span class="symbol">${tag}</span><strong>${title}</strong><small>${desc}</small>`;
    b.onclick = () => openTool(id, true);
    $("tiles").append(b);
  }
};
document.querySelectorAll("[data-filter]").forEach(
  (b) =>
    (b.onclick = () => {
      filter = b.dataset.filter;
      document.querySelectorAll("[data-filter]").forEach((x) => {
        x.classList.toggle("active", x === b);
        x.setAttribute("aria-pressed", String(x === b));
      });
      if (
        filter !== "all" &&
        !tools.some((t) => t[0] === active && t[1] === filter)
      )
        openTool(tools.find((t) => t[1] === filter)[0]);
      else drawTiles();
    }),
);
function openTool(id, scroll = false) {
  active = id;
  drawTiles();
  let t = tools.find((t) => t[0] === id);
  $("panel").innerHTML =
    `<h2 id="tool-title" tabindex="-1">${t[3]}</h2><p class="muted">${t[4]}</p>`;
  let p = $("panel");
  const add = (html) => p.insertAdjacentHTML("beforeend", html);
  let calc;
  if (id === "split") {
    add(
      `<div class="fields">${field("amount", "총 금액 (원)", 50000, "number", 'min="0" step="1"')}${field("people", "인원 (명)", 3, "number", 'min="1" step="1"')}</div>${result()}`,
    );
    calc = () => {
      const { a, n, q, r } = split(value("amount"), value("people"));
      out(
        r
          ? `${fmt(r)}명 × ${won(q + 1)}\n${fmt(n - r)}명 × ${won(q)}\n합계 ${won(a)}`
          : `1인당 ${won(q)}\n합계 ${won(a)}`,
      );
    };
  }
  if (id === "loan") {
    add(
      `<div class="fields">${field("principal", "원금 (원)", 1000000)}${field("rate", "연이율 (%)", 5, "number", 'step="any"')}${field("days", "기간 (일)", 365, "number", 'step="1"')}</div><p class="muted">단리·365일 기준, 세금·수수료·상환 일정 제외.</p>${result()}`,
    );
    calc = () => {
      const { a, i } = interest(
        value("principal"),
        value("rate"),
        value("days"),
      );
      out(`이자 ${won(i)}\n원리금 합계 ${won(a + i)}`);
    };
  }
  if (id === "text") {
    add(
      `<label for="content">텍스트 입력</label><textarea id="content" placeholder="문장을 입력하거나 붙여넣으세요."></textarea>${result()}`,
    );
    calc = () => {
      const { all, compact, bytes } = count(value("content"));
      out(
        `공백 포함 ${fmt(all)}자\n공백 제외 ${fmt(compact)}자\nUTF-8 ${fmt(bytes)}바이트`,
      );
    };
  }
  if (id === "work") {
    add(
      `<a download href='timesheet.csv'>근무 기록표 예시 다운로드 (CSV)</a><div class="fields">${field("start", "시작 시간", "09:00", "time")}${field("end", "종료 시간", "18:00", "time")}${field("break", "휴게시간 (분)", 60, "number", 'min="0" step="1"')}</div><p class="muted">종료 시간이 시작보다 이르면 다음 날 종료로 계산합니다. 동일 시간은 0분입니다.</p>${result()}`,
    );
    calc = () => {
      const m = minutes(value("start"), value("end"), value("break"));
      out(`실근무 ${Math.floor(m / 60)}시간 ${m % 60}분\n총 ${fmt(m)}분`);
    };
  }
  if (id === "budget") {
    add(
      `<div class="fields">${field("total", "전체 예산 (원)", 20000000)}${field("venue", "예식장", 8000000)}${field("studio", "스드메", 2500000)}${field("travel", "신혼여행", 3000000)}${field("gift", "예물·예단", 2000000)}${field("other", "기타", 1000000)}</div>${result()}`,
    );
    calc = () => {
      const { total, sum } = budget(
        value("total"),
        ["venue", "studio", "travel", "gift", "other"].map(value),
      );
      out(
        `지출 합계 ${won(sum)}\n${total >= sum ? "남은 예산" : "초과 지출"} ${won(Math.abs(total - sum))}`,
      );
    };
  }
  if (id === "guest") {
    add(
      `<a download href='wedding.csv'>축의금 장부 예시 다운로드 (CSV)</a><p class="muted">장부는 현재 열린 페이지에만 유지됩니다. 새로고침 전에 CSV를 저장하세요. 실제 개인정보 대신 테스트 데이터를 권장합니다.</p><form id="guestform"><div class="fields">${field("guestname", "이름", "", "text", 'maxlength="60" required')}${field("giftamount", "축의금 (원)", 100000, "number", 'min="0" step="1" required')}${field("adults", "대인 식권", 1, "number", 'min="0" step="1" required')}${field("children", "소인 식권", 0, "number", 'min="0" step="1" required')}</div><button class="primary" type="submit">장부에 추가</button></form>${result()}<div class="tablewrap"><table><thead><tr><th>순번</th><th>이름</th><th>축의금</th><th>대인</th><th>소인</th><th>관리</th></tr></thead><tbody id="guestrows"></tbody></table></div><div class="actions"><button id="export">CSV 다운로드</button><button id="clear">전체 삭제</button></div>`,
    );
    $("guestform").onsubmit = (e) => {
      e.preventDefault();
      run(() => {
        let name = $("guestname").value.trim();
        if (!name) throw Error("이름을 입력해 주세요.");
        guests.push({
          name,
          amount: num("giftamount", { int: true, max: 1e12 }),
          adults: num("adults", { int: true, max: 1000 }),
          children: num("children", { int: true, max: 1000 }),
        });
        $("guestname").value = "";
        drawGuests();
      });
    };
    $("export").onclick = () => {
      if (!guests.length) {
        out("저장할 장부가 없습니다.");
        return;
      }
      let rows = [
        ["순번", "이름", "축의금", "대인", "소인"],
        ...guests.map((g, i) => [
          i + 1,
          g.name,
          g.amount,
          g.adults,
          g.children,
        ]),
      ];
      let url = URL.createObjectURL(
        new Blob(
          ["\ufeff" + rows.map((r) => r.map(csvCell).join(",")).join("\r\n")],
          { type: "text/csv;charset=utf-8" },
        ),
      );
      let a = document.createElement("a");
      a.href = url;
      a.download = "alltools-guestbook.csv";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
    $("clear").onclick = () => {
      if (confirm("현재 장부를 모두 삭제할까요?")) {
        guests = [];
        drawGuests();
      }
    };
    drawGuests();
  }
  if (calc) {
    p.querySelectorAll("input,textarea").forEach((el) =>
      el.addEventListener("input", () => run(calc)),
    );
    run(calc);
  }
  if (scroll) {
    p.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
    $("tool-title").focus({ preventScroll: true });
  }
}
function drawGuests() {
  const totals = ledger(guests);
  let body = $("guestrows");
  body.replaceChildren();
  guests.forEach((g, i) => {
    let tr = document.createElement("tr");
    [i + 1, g.name, won(g.amount), g.adults, g.children].forEach((v) => {
      let td = document.createElement("td");
      td.textContent = v;
      tr.append(td);
    });
    let td = document.createElement("td"),
      b = document.createElement("button");
    b.textContent = "삭제";
    b.setAttribute("aria-label", `${i + 1}번 삭제`);
    b.onclick = () => {
      guests.splice(i, 1);
      drawGuests();
    };
    td.append(b);
    tr.append(td);
    body.append(tr);
  });
  out(
    `${fmt(guests.length)}건 · 축의금 ${won(totals.amount)}\n대인 ${fmt(totals.adults)}장 · 소인 ${fmt(totals.children)}장`,
  );
}
openTool(document.body.dataset.toolId || "split");
