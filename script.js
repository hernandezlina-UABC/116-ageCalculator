const form = document.getElementById("age-form");
const birthdateInput = document.getElementById("birthdate");
const errorMessageEl = document.getElementById("error-message");
const resetBtn = document.getElementById("reset-btn");

const resultSection = document.getElementById("result");
const birthdayBadge = document.getElementById("birthday-badge");
const yearsValueEl = document.getElementById("years-value");
const monthsValueEl = document.getElementById("months-value");
const daysValueEl = document.getElementById("days-value");
const yearsLabelEl = document.getElementById("years-label");
const monthsLabelEl = document.getElementById("months-label");
const daysLabelEl = document.getElementById("days-label");
const summaryTextEl = document.getElementById("summary-text");

const DATE_FORMAT_REGEX = /^\d{2}\/\d{2}\/\d{4}$/;

function getTodayMidnight() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function parseAndValidateDate(rawValue) {
  const trimmed = rawValue.trim();

  if (!trimmed) {
    return { error: "Please enter your birthdate." };
  }

  if (!DATE_FORMAT_REGEX.test(trimmed)) {
    return { error: "Invalid date. Please use DD/MM/YYYY." };
  }

  const [dayStr, monthStr, yearStr] = trimmed.split("/");
  const day = parseInt(dayStr, 10);
  const month = parseInt(monthStr, 10);
  const year = parseInt(yearStr, 10);

  if (year < 1 || month < 1 || month > 12 || day < 1 || day > 31) {
    return { error: "Invalid date. Please use DD/MM/YYYY." };
  }

  const birthDate = new Date(year, month - 1, day);
  birthDate.setFullYear(year);

  const isRealCalendarDate =
    birthDate.getFullYear() === year &&
    birthDate.getMonth() === month - 1 &&
    birthDate.getDate() === day;

  if (!isRealCalendarDate) {
    return { error: "Invalid date. Please use DD/MM/YYYY." };
  }

  const today = getTodayMidnight();
  if (birthDate > today) {
    return { error: "Date cannot be in the future." };
  }

  return { birthDate, today };
}

function calculateExactAge(birthDate, today) {
  const isBirthday =
    birthDate.getDate() === today.getDate() &&
    birthDate.getMonth() === today.getMonth();

  if (isBirthday) {
    return {
      years: today.getFullYear() - birthDate.getFullYear(),
      months: 0,
      days: 0,
      isBirthday: true,
    };
  }

  let years = today.getFullYear() - birthDate.getFullYear();
  let months = today.getMonth() - birthDate.getMonth();
  let days = today.getDate() - birthDate.getDate();

  if (days < 0) {
    months -= 1;
    const daysInPrevMonth = new Date(
      today.getFullYear(),
      today.getMonth(),
      0
    ).getDate();
    const clampedBirthDay = Math.min(birthDate.getDate(), daysInPrevMonth);
    days = daysInPrevMonth - clampedBirthDay + today.getDate();
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  return { years, months, days, isBirthday: false };
}

function pluralize(value, singular, plural) {
  return value === 1 ? singular : plural;
}

function showError(message) {
  errorMessageEl.textContent = message;
  birthdateInput.classList.add("input-error");
  birthdateInput.setAttribute("aria-invalid", "true");
  resultSection.classList.remove("visible");
}

function clearError() {
  errorMessageEl.textContent = "";
  birthdateInput.classList.remove("input-error");
  birthdateInput.removeAttribute("aria-invalid");
}

function renderResult({ years, months, days, isBirthday }) {
  clearError();

  yearsValueEl.textContent = years;
  monthsValueEl.textContent = months;
  daysValueEl.textContent = days;

  yearsLabelEl.textContent = pluralize(years, "Year", "Years");
  monthsLabelEl.textContent = pluralize(months, "Month", "Months");
  daysLabelEl.textContent = pluralize(days, "Day", "Days");

  const yearWord = pluralize(years, "year", "years");
  const monthWord = pluralize(months, "month", "months");
  const dayWord = pluralize(days, "day", "days");

  summaryTextEl.textContent = `${years} ${yearWord}, ${months} ${monthWord}, ${days} ${dayWord}`;
  birthdayBadge.classList.toggle("visible", isBirthday && years > 0);
  resultSection.classList.add("visible");
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const validation = parseAndValidateDate(birthdateInput.value);
  if (validation.error) {
    showError(validation.error);
    return;
  }

  const age = calculateExactAge(validation.birthDate, validation.today);
  renderResult(age);
});

resetBtn.addEventListener("click", () => {
  birthdateInput.value = "";
  clearError();
  resultSection.classList.remove("visible");
  birthdayBadge.classList.remove("visible");
  birthdateInput.focus();
});