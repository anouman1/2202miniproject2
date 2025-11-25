// ---------------------------
// Course Class
// ---------------------------
class Course {
    constructor(id, title, department, level, credits, instructor, semester, detail) {
        this.id = id;
        this.title = title;
        this.department = department;
        this.level = level;
        this.credits = credits;
        this.instructor = instructor || "TBA";
        this.semester = semester;
        this.detail = detail || "No description available.";
    }

    // Factory method with validation
    static fromData(obj) {
        if (!obj.id || !obj.title) {
            throw new Error("Course missing required fields (id/title).");
        }
        return new Course(
            obj.id,
            obj.title,
            obj.department ?? "Unknown",
            obj.level ?? "Unknown",
            obj.credits ?? "Unknown",
            obj.instructor ?? "TBA",
            obj.semester ?? "Unknown",
            obj.detail ?? "No description available."
        );
    }

    // Convert semester to sortable numeric form
    getSemesterValue() {
        const order = { Winter: 1, Spring: 2, Summer: 3, Fall: 4 };
        let [season, year] = this.semester.split(" ");
        year = parseInt(year);
        if (!order[season] || isNaN(year)) return NaN;
        return year * 10 + order[season];
    }
}

// ---------------------------
// Global Data
// ---------------------------
let allCourses = [];
let filteredCourses = [];

// DOM elements
const fileInput = document.getElementById("fileInput");
const fileNameSpan = document.getElementById("fileName");
const errorDiv = document.getElementById("errorMessage");

const departmentFilter = document.getElementById("departmentFilter");
const levelFilter = document.getElementById("levelFilter");
const creditsFilter = document.getElementById("creditsFilter");
const instructorFilter = document.getElementById("instructorFilter");
const sortSelect = document.getElementById("sortSelect");

const listDiv = document.getElementById("courseList");
const detailsDiv = document.getElementById("courseDetails");

// ---------------------------
// Load JSON File
// ---------------------------
fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];
    if (!file) return;

    fileNameSpan.textContent = file.name;
    errorDiv.textContent = "";

    const reader = new FileReader();

    reader.onload = e => {
        try {
            const data = JSON.parse(e.target.result);

            if (!Array.isArray(data)) {
                throw new Error("JSON must be an array.");
            }

            const parsed = [];
            const errors = [];

            data.forEach((item, index) => {
                try {
                    parsed.push(Course.fromData(item));
                } catch (err) {
                    errors.push(`Skipped course ${index + 1}: ${err.message}`);
                }
            });

            allCourses = parsed;
            filteredCourses = [...parsed];

            if (errors.length > 0) {
                errorDiv.textContent = errors.join(" ");
            }

            generateDropdowns();
            updateDisplay();

        } catch (err) {
            errorDiv.textContent = "Invalid JSON file format.";
            listDiv.innerHTML = "";
            detailsDiv.innerHTML = `<p class="placeholder">Unable to load courses.</p>`;
        }
    };

    reader.readAsText(file);
});

// ---------------------------
// Generate Filter Options
// ---------------------------
function generateDropdowns() {
    const departments = new Set();
    const levels = new Set();
    const credits = new Set();
    const instructors = new Set();

    allCourses.forEach(c => {
        departments.add(c.department);
        levels.add(c.level);
        credits.add(c.credits);
        instructors.add(c.instructor);
    });

    fill(departmentFilter, departments);
    fill(levelFilter, levels);
    fill(creditsFilter, credits);
    fill(instructorFilter, instructors);
}

function fill(select, set) {
    select.innerHTML = `<option value="All">All</option>`;
    Array.from(set).sort().forEach(val => {
        const opt = document.createElement("option");
        opt.value = val;
        opt.textContent = val;
        select.appendChild(opt);
    });
}

// ---------------------------
// Apply Filters
// ---------------------------
departmentFilter.addEventListener("change", updateDisplay);
levelFilter.addEventListener("change", updateDisplay);
creditsFilter.addEventListener("change", updateDisplay);
instructorFilter.addEventListener("change", updateDisplay);
sortSelect.addEventListener("change", updateDisplay);

function updateDisplay() {
    filteredCourses = allCourses.filter(c => {

        const dep = departmentFilter.value;
        const lvl = levelFilter.value;
        const cr = creditsFilter.value;
        const inst = instructorFilter.value;

        return (dep === "All" || c.department === dep) &&
               (lvl === "All" || String(c.level) === lvl) &&
               (cr === "All" || String(c.credits) === cr) &&
               (inst === "All" || c.instructor === inst);
    });

    applySort();
    renderList();

    if (filteredCourses.length > 0) {
        showDetails(filteredCourses[0]);
    } else {
        detailsDiv.innerHTML = `<p class="placeholder">No courses match filters.</p>`;
    }
}

// ---------------------------
// Sorting
// ---------------------------
function applySort() {
    const val = sortSelect.value;

    if (val === "id-asc")
        filteredCourses.sort((a, b) => a.id.localeCompare(b.id));

    else if (val === "id-desc")
        filteredCourses.sort((a, b) => b.id.localeCompare(a.id));

    else if (val === "title-asc")
        filteredCourses.sort((a, b) => a.title.localeCompare(b.title));

    else if (val === "title-desc")
        filteredCourses.sort((a, b) => b.title.localeCompare(a.title));

    else if (val === "sem-earliest")
        filteredCourses.sort((a, b) => a.getSemesterValue() - b.getSemesterValue());

    else if (val === "sem-latest")
        filteredCourses.sort((a, b) => b.getSemesterValue() - a.getSemesterValue());
}

// ---------------------------
// Render Course List
// ---------------------------
function renderList() {
    listDiv.innerHTML = "";
    filteredCourses.forEach(c => {
        const div = document.createElement("div");
        div.className = "course-item";
        div.textContent = c.id;

        div.addEventListener("click", () => {
            showDetails(c);
            highlight(c.id);
        });

        listDiv.appendChild(div);
    });
}

function highlight(id) {
    Array.from(listDiv.children).forEach(div => {
        div.classList.toggle("active", div.textContent === id);
    });
}

// ---------------------------
// Show Details
// ---------------------------
function showDetails(c) {
    detailsDiv.innerHTML = `
        <h2>${c.id}</h2>
        <p><strong>Title:</strong> ${c.title}</p>
        <p><strong>Department:</strong> ${c.department}</p>
        <p><strong>Level:</strong> ${c.level}</p>
        <p><strong>Credits:</strong> ${c.credits}</p>
        <p><strong>Instructor:</strong> ${c.instructor}</p>
        <p><strong>Semester:</strong> ${c.semester}</p>
        <p style="margin-top:1rem;">${c.detail}</p>
    `;
}