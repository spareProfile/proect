const solved = JSON.parse(localStorage.getItem("solved") || "[]");

document.getElementById("cases").innerHTML = CASES.map(c => `
  <article class="card">
    <div class="icon">${c.icon}</div>
    <h3>${c.title}</h3>
    <p>${c.story}</p>
    <p>${solved.includes(c.id)
      ? '<span class="stamp green">Раскрыто</span>'
      : '<span class="stamp">Не раскрыто</span>'}</p>
    <a class="btn" href="case.html?id=${c.id}">Расследовать</a>
  </article>`).join("");
