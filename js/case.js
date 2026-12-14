const id = Number(new URLSearchParams(location.search).get("id"));
const current = CASES.find(c => c.id === id) || CASES[0];
const $ = name => document.getElementById(name);

// Заголовок и описание
$("title").textContent = current.icon + " " + current.title;
$("story").textContent = current.story;

// Карточки подозреваемых
$("suspects").innerHTML = current.suspects.map(s => `
  <article class="card">
    <div class="icon">${s.icon}</div>
    <h3>${s.name}</h3>
    <p><b>${s.job}</b></p>
    <p>${s.alibi}</p>
  </article>`).join("");

// Галерея улик
$("evidence").innerHTML = current.evidence.map((e, i) => `
  <button class="clue" data-index="${i}">
    <span class="icon">${e.icon}</span>${e.name}
  </button>`).join("");

// Хронология
$("timeline").innerHTML = current.timeline
  .map(([time, text]) => `<li><b>${time}</b> ${text}</li>`).join("");

// Варианты в выпадающих списках
function fillSelect(select, list) {
  select.innerHTML = '<option value="">— выберите —</option>' +
    list.map((item, i) => `<option value="${i}">${item.name}</option>`).join("");
}
fillSelect($("suspectSelect"), current.suspects);
fillSelect($("clueSelect"), current.evidence);

// Окно с увеличенной уликой
$("evidence").addEventListener("click", event => {
  const button = event.target.closest(".clue");
  if (!button) return;
  const item = current.evidence[button.dataset.index];
  $("modalIcon").textContent = item.icon;
  $("modalName").textContent = item.name;
  $("modalText").textContent = item.text;
  $("modal").hidden = false;
});
$("closeModal").onclick = () => $("modal").hidden = true;

const form = $("solveForm");
form.confidence.oninput = () => $("percent").textContent = form.confidence.value;

// Отправка решения
form.addEventListener("submit", event => {
  event.preventDefault(); // страница не перезагружается

  const detective = form.detective.value.trim();
  const reason = form.reason.value.trim();
  $("result").hidden = true;
  if (detective.length < 2) return $("error").textContent = "Введите имя (минимум 2 буквы).";
  if (reason.length < 15) return $("error").textContent = "Объяснение должно быть не короче 15 символов.";
  $("error").textContent = "";

  const suspect = current.suspects[form.suspect.value].name;
  const clue = current.evidence[form.clue.value].name;
  const win = Number(form.suspect.value) === current.answer &&
              Number(form.clue.value) === current.key;

  // Имитация отправки на сервер: выводим поля рядом с формой.
  $("result").textContent =
    (win ? "🎉 Дело раскрыто!\n" + current.solution : "❌ Версия не подтвердилась. Перепроверьте алиби.") +
    `\n\nДетектив: ${detective}\nПодозреваемый: ${suspect}\nУлика: ${clue}` +
    `\nУверенность: ${form.confidence.value}%\nОбъяснение: ${reason}`;
  $("result").hidden = false;

  // localStorage вместо базы данных
  const history = JSON.parse(localStorage.getItem("history") || "[]");
  history.push(`${current.title}: ${detective} → ${suspect} (${win ? "верно" : "неверно"})`);
  localStorage.setItem("history", JSON.stringify(history));

  if (win) {
    const solved = JSON.parse(localStorage.getItem("solved") || "[]");
    if (!solved.includes(current.id)) solved.push(current.id);
    localStorage.setItem("solved", JSON.stringify(solved));
  }
});

// Красные нити от папки дела к каждому подозреваемому и улике
function drawStrings() {
  const board = $("board").getBoundingClientRect();
  const pin = element => {
    const r = element.getBoundingClientRect();
    return [r.left - board.left + r.width / 2 - 10, r.top - board.top - 10];
  };
  const file = $("caseFile").getBoundingClientRect();
  const x1 = file.left - board.left + file.width / 2 - 10;
  const y1 = file.bottom - board.top - 20;
  $("strings").innerHTML = [...document.querySelectorAll("#suspects .card, .clue")].map(el => {
    const [x2, y2] = pin(el);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  }).join("");
}
// ResizeObserver перерисовывает нити при изменении размера доски
new ResizeObserver(() => setTimeout(drawStrings, 900)).observe($("board"));
