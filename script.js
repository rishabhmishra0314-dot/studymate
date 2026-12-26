// =====================================
// STUDYMATE - COMPLETE JAVASCRIPT
// =====================================

// SUBJECTS
let defaultSubjects = [
  "Python", "SQL", "Excel",
  "Cybersecurity", "Projects"
];

let subjects = JSON.parse(
  localStorage.getItem("studySubjects") || "null"
) || defaultSubjects;

let categories = JSON.parse(
  localStorage.getItem("studyCategories") || "null"
) || subjects.map(() => "Skills");

let completed = JSON.parse(
  localStorage.getItem("studyTasks") || "[]"
);

// SUBJECT-WISE STUDY TIME
let studyTimes = JSON.parse(
  localStorage.getItem("studyTimes") || "{}"
);

// SAVE SUBJECTS
function saveSubjects() {
  localStorage.setItem("studySubjects", JSON.stringify(subjects));
  localStorage.setItem("studyCategories", JSON.stringify(categories));
  localStorage.setItem("studyTasks", JSON.stringify(completed));
}

// DISPLAY SUBJECTS
function showTasks() {
  let html = "";

  html += "<h3>🎓 College Subjects</h3>";

  subjects.forEach((subject, index) => {
    if (categories[index] !== "College") return;

    html += `
      <div class="task">
        <label>
          <input type="checkbox"
            ${completed.includes(index) ? "checked" : ""}
            onchange="toggleTask(${index})">
          ${subject}
        </label>
        <button type="button"
          class="delete-subject"
          onclick="deleteSubject(${index})">
          Delete
        </button>
      </div>
    `;
  });

  html += "<h3>💻 Skill Development</h3>";

  subjects.forEach((subject, index) => {
    if (categories[index] !== "Skills") return;

    html += `
      <div class="task">
        <label>
          <input type="checkbox"
            ${completed.includes(index) ? "checked" : ""}
            onchange="toggleTask(${index})">
          ${subject}
        </label>
        <button type="button"
          class="delete-subject"
          onclick="deleteSubject(${index})">
          Delete
        </button>
      </div>
    `;
  });

  document.getElementById("tasks").innerHTML = html;

  let progress = subjects.length
    ? Math.round(completed.length / subjects.length * 100)
    : 0;

  document.getElementById("progress").innerText = progress + "%";

  saveSubjects();
  updateSubjectDropdown();
  showStudyTimes();
}

// ADD SUBJECT
function addSubject() {
  let input = document.getElementById("newSubject");
  let category = document.getElementById("subjectCategory");
  let name = input.value.trim();

  if (!name) {
    alert("Please enter a subject name!");
    return;
  }

  if (subjects.some(s =>
    s.toLowerCase() === name.toLowerCase()
  )) {
    alert("This subject already exists!");
    return;
  }

  subjects.push(name);
  categories.push(category.value);

  input.value = "";
  showTasks();
}

// DELETE SUBJECT
function deleteSubject(index) {
  if (!confirm("Delete " + subjects[index] + "?")) return;

  let removedName = subjects[index];

  subjects.splice(index, 1);
  categories.splice(index, 1);

  completed = completed
    .filter(i => i !== index)
    .map(i => i > index ? i - 1 : i);

  delete studyTimes[removedName];

  saveSubjects();

  localStorage.setItem(
    "studyTimes",
    JSON.stringify(studyTimes)
  );

  showTasks();
}

// MARK SUBJECT COMPLETE
function toggleTask(index) {
  if (completed.includes(index)) {
    completed = completed.filter(i => i !== index);
  } else {
    completed.push(index);
  }

  showTasks();
}

// =====================================
// SUBJECT DROPDOWN
// =====================================

function updateSubjectDropdown() {
  let dropdown = document.getElementById("studySubject");
  let previousValue = dropdown.value;

  dropdown.innerHTML =
    '<option value="">Choose a subject</option>';

  subjects.forEach(subject => {
    let option = document.createElement("option");
    option.value = subject;
    option.textContent = subject;
    dropdown.appendChild(option);
  });

  if (subjects.includes(previousValue)) {
    dropdown.value = previousValue;
  }
}

// =====================================
// CUSTOM STUDY TIMER
// =====================================

let seconds = 0;
let timerInterval = null;
let activeStudySubject = null;

function getSelectedDuration() {
  let hours = Number(
    document.getElementById("studyHours").value
  );

  let minutes = Number(
    document.getElementById("studyMinutes").value
  );

  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 || hours > 24 ||
    minutes < 0 || minutes > 59
  ) {
    return 0;
  }

  return hours * 3600 + minutes * 60;
}

function formatTime(value) {
  let h = Math.floor(value / 3600);
  let m = Math.floor((value % 3600) / 60);
  let s = value % 60;

  if (h > 0) {
    return String(h).padStart(2, "0") + ":" +
      String(m).padStart(2, "0") + ":" +
      String(s).padStart(2, "0");
  }

  return String(m).padStart(2, "0") + ":" +
    String(s).padStart(2, "0");
}

function updateTimer() {
  document.getElementById("timer").innerText =
    formatTime(seconds);
}

function startTimer() {
  if (timerInterval) return;

  if (seconds <= 0) {
    seconds = getSelectedDuration();
  }

  if (seconds <= 0) {
    alert("Please select a valid study duration!");
    return;
  }

  let selected =
    document.getElementById("studySubject").value;

  if (!selected) {
    alert("Please select a subject first!");
    return;
  }

  activeStudySubject = selected;

  timerInterval = setInterval(() => {
    if (seconds > 0) {
      seconds--;

      studyTimes[activeStudySubject] =
        (studyTimes[activeStudySubject] || 0) + 1;

      localStorage.setItem(
        "studyTimes",
        JSON.stringify(studyTimes)
      );

      updateTimer();
      showStudyTimes();
    }

    if (seconds <= 0) {
      pauseTimer();
      alert("Study session completed! 🎉");
    }
  }, 1000);
}

function pauseTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}

function resetTimer() {
  pauseTimer();
  activeStudySubject = null;
  seconds = getSelectedDuration();
  updateTimer();
}

// UPDATE WHEN DURATION CHANGES
function updateCustomDuration() {
  if (!timerInterval) {
    seconds = getSelectedDuration();
    updateTimer();
  }
}

document.getElementById("studyHours").addEventListener(
  "input", updateCustomDuration
);

document.getElementById("studyMinutes").addEventListener(
  "input", updateCustomDuration
);

// =====================================
// SUBJECT STUDY TIME SUMMARY
// =====================================

function showStudyTimes() {
  let box = document.getElementById("subjectTimeSummary");

  let html = "";
  let total = 0;

  subjects.forEach(subject => {
    let time = studyTimes[subject] || 0;
    total += time;

    html += `
      <div class="task">
        <strong>${subject}</strong>
        <span>${formatStudyDuration(time)}</span>
      </div>
    `;
  });

  html += `
    <h3>Total Study Time: ${formatStudyDuration(total)}</h3>
  `;

  box.innerHTML = html;
}

function formatStudyDuration(value) {
  let h = Math.floor(value / 3600);
  let m = Math.floor((value % 3600) / 60);

  return h > 0
    ? h + " hr " + m + " min"
    : m + " min";
}

// =====================================
// STUDY REMINDER
// =====================================

function setAlarm() {
  let time = document.getElementById("alarmTime").value;

  if (!time) {
    alert("Please select a time!");
    return;
  }

  localStorage.setItem("studyAlarm", time);

  document.getElementById("alarmStatus").innerText =
    "Reminder set for " + time;

  alert("Reminder time saved! Keep the app open for now.");
}

let savedAlarm = localStorage.getItem("studyAlarm");

if (savedAlarm) {
  document.getElementById("alarmTime").value = savedAlarm;
  document.getElementById("alarmStatus").innerText =
    "Reminder set for " + savedAlarm;
}

// =====================================
// START STUDYMATE
// =====================================

showTasks();

seconds = getSelectedDuration();
updateTimer();
// Register StudyMate Service Worker
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js")
      .catch(error => console.error("Service worker registration failed:", error));
  });
}