const totalDays = 365;
const storagePrefix = "calendario365-marked-v1-";
const daysGrid = document.querySelector("#days-grid");
const calendarYear = document.querySelector("#calendar-year");
const progressCount = document.querySelector("#progress-count");
const progressTrack = document.querySelector("#progress-track");
const progressFill = document.querySelector("#progress-fill");
const progressCaption = document.querySelector("#progress-caption");
const storageMessage = document.querySelector("#storage-message");
const resetButton = document.querySelector("#reset-button");
let year = new Date().getFullYear();
let markedDays = new Set();
let storageAvailable = true;

function showStorageError(message) {
  storageMessage.textContent = message;
  storageMessage.hidden = false;
}

function loadMarks() {
  markedDays = new Set();
  storageMessage.hidden = true;
  storageAvailable = true;
  try {
    const saved = localStorage.getItem(storagePrefix + year);
    if (saved === null) return;
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed) || parsed.some((day) => !Number.isInteger(day))) {
      throw new Error("Formato de marcas no válido.");
    }
    markedDays = new Set(parsed.filter((day) => day >= 1 && day <= totalDays));
  } catch (error) {
    storageAvailable = false;
    showStorageError("No pudimos leer las marcas guardadas. Puedes seguir usando el calendario, pero los cambios no se conservarán.");
  }
}

function saveMarks() {
  if (!storageAvailable) return;
  try {
    localStorage.setItem(storagePrefix + year, JSON.stringify([...markedDays]));
  } catch (error) {
    storageAvailable = false;
    showStorageError("El navegador no pudo guardar tus cambios. Tus marcas seguirán visibles mientras esta página esté abierta.");
  }
}

function updateProgress() {
  const count = markedDays.size;
  const percentage = Math.round((count / totalDays) * 100);
  progressCount.textContent = `${count} de ${totalDays} días`;
  progressTrack.setAttribute("aria-valuemax", String(totalDays));
  progressTrack.setAttribute("aria-valuenow", String(count));
  progressFill.style.width = `${percentage}%`;
  progressCaption.textContent = count === totalDays
    ? "¡Completaste todos los días del año!"
    : count === 0
      ? "Un día a la vez."
      : `${percentage}% del año marcado`;
}

function renderCalendar() {
  calendarYear.textContent = String(year);
  daysGrid.replaceChildren();
  for (let day = 1; day <= totalDays; day += 1) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "day";
    button.textContent = String(day);
    button.dataset.day = String(day);
    button.setAttribute("aria-label", `Día ${day} de ${totalDays} del año ${year}`);
    button.setAttribute("aria-pressed", String(markedDays.has(day)));
    if (markedDays.has(day)) button.classList.add("is-marked");
    button.addEventListener("click", () => {
      if (markedDays.has(day)) markedDays.delete(day);
      else markedDays.add(day);
      button.classList.toggle("is-marked", markedDays.has(day));
      button.setAttribute("aria-pressed", String(markedDays.has(day)));
      saveMarks();
      updateProgress();
    });
    daysGrid.append(button);
  }
  updateProgress();
}

document.querySelector("#previous-year").addEventListener("click", () => {
  year -= 1;
  loadMarks();
  renderCalendar();
});
document.querySelector("#next-year").addEventListener("click", () => {
  year += 1;
  loadMarks();
  renderCalendar();
});
resetButton.addEventListener("click", () => {
  if (markedDays.size === 0 || !window.confirm(`¿Desmarcar todos los días de ${year}?`)) return;
  markedDays.clear();
  saveMarks();
  renderCalendar();
});
loadMarks();
renderCalendar();
