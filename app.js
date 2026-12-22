const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
const weekdays = ["L", "M", "X", "J", "V", "S", "D"];
const storagePrefix = "calendario365-marked-v1-";
const monthsGrid = document.querySelector("#months-grid");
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

function daysInYear(value) {
  return (new Date(value + 1, 0, 1) - new Date(value, 0, 1)) / 86400000;
}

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
    const yearLength = daysInYear(year);
    if (!Array.isArray(parsed) || parsed.some((day) => !Number.isInteger(day))) {
      throw new Error("Formato de marcas no válido.");
    }
    markedDays = new Set(parsed.filter((day) => day >= 1 && day <= yearLength));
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
  const totalDays = daysInYear(year);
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

function dayOfYear(monthIndex, day) {
  return Math.floor((new Date(year, monthIndex, day) - new Date(year, 0, 1)) / 86400000) + 1;
}

function renderCalendar() {
  calendarYear.textContent = String(year);
  monthsGrid.replaceChildren();
  monthNames.forEach((monthName, monthIndex) => {
    const card = document.createElement("section");
    card.className = "month-card";
    const heading = document.createElement("h3");
    heading.textContent = monthName;
    card.append(heading);
    const weekdayRow = document.createElement("div");
    weekdayRow.className = "weekdays";
    weekdayRow.setAttribute("aria-hidden", "true");
    weekdays.forEach((weekday) => {
      const label = document.createElement("span");
      label.textContent = weekday;
      weekdayRow.append(label);
    });
    card.append(weekdayRow);
    const daysGrid = document.createElement("div");
    daysGrid.className = "days-grid";
    const firstWeekday = (new Date(year, monthIndex, 1).getDay() + 6) % 7;
    for (let blank = 0; blank < firstWeekday; blank += 1) {
      const spacer = document.createElement("span");
      spacer.className = "day-spacer";
      spacer.setAttribute("aria-hidden", "true");
      daysGrid.append(spacer);
    }
    const monthLength = new Date(year, monthIndex + 1, 0).getDate();
    for (let day = 1; day <= monthLength; day += 1) {
      const dayNumber = dayOfYear(monthIndex, day);
      const date = new Date(year, monthIndex, day);
      const button = document.createElement("button");
      button.type = "button";
      button.className = "day";
      button.textContent = String(day);
      button.dataset.day = String(dayNumber);
      button.setAttribute("aria-label", `${day} de ${monthName} de ${year}`);
      button.setAttribute("aria-pressed", String(markedDays.has(dayNumber)));
      if (markedDays.has(dayNumber)) button.classList.add("is-marked");
      if (date.toDateString() === new Date().toDateString()) {
        button.classList.add("is-today");
        button.setAttribute("aria-current", "date");
      }
      button.addEventListener("click", () => {
        if (markedDays.has(dayNumber)) markedDays.delete(dayNumber);
        else markedDays.add(dayNumber);
        button.classList.toggle("is-marked", markedDays.has(dayNumber));
        button.setAttribute("aria-pressed", String(markedDays.has(dayNumber)));
        saveMarks();
        updateProgress();
      });
      daysGrid.append(button);
    }
    card.append(daysGrid);
    monthsGrid.append(card);
  });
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
