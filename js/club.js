const $ = name => document.getElementById(name);
const form = $("clubForm");

// Нельзя выбрать дату рождения в будущем
form.birth.max = new Date().toISOString().slice(0, 10);

form.addEventListener("submit", event => {
  event.preventDefault();
  const fio = form.fio.value.trim();
  const password = form.password.value;
  $("result").hidden = true;

  // Дополнительные проверки на JavaScript
  if (fio.split(/\s+/).length < 2)
    return $("error").textContent = "Введите фамилию и имя.";
  if (!/\d/.test(password))
    return $("error").textContent = "В пароле должна быть хотя бы одна цифра.";
  const age = (Date.now() - new Date(form.birth.value)) / (365.25 * 24 * 3600 * 1000);
  if (age < 12)
    return $("error").textContent = "Вступить можно с 12 лет.";
  $("error").textContent = "";

  // Пароль не показываем и не сохраняем
  const user = {
    fio,
    email: form.email.value,
    phone: form.phone.value,
    birth: form.birth.value,
    level: form.level.value,
    news: form.news.checked ? "да" : "нет"
  };
  localStorage.setItem("user", JSON.stringify(user));

  $("result").textContent = `Добро пожаловать в клуб!\n\nФИО: ${user.fio}\nE-mail: ${user.email}` +
    `\nТелефон: ${user.phone}\nДата рождения: ${user.birth}\nУровень: ${user.level}\nНовости: ${user.news}`;
  $("result").hidden = false;
  form.reset();
});

// История расследований из localStorage
function showHistory() {
  const history = JSON.parse(localStorage.getItem("history") || "[]");
  $("history").replaceChildren(...(history.length ? history : ["Пока пусто."]).map(text => {
    const li = document.createElement("li");
    li.textContent = text;
    return li;
  }));
}
showHistory();

$("clear").onclick = () => {
  localStorage.removeItem("history");
  localStorage.removeItem("solved");
  showHistory();
};
