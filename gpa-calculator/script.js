document.addEventListener("DOMContentLoaded", function () {

    // ==========================================
    // ELEMENTS
    // ==========================================

    const gpaForm = document.getElementById("gpaForm");
    const courseList = document.getElementById("courseList");
    const addCourseBtn = document.getElementById("addCourse");
    const resetButton = document.getElementById("resetButton");
    const formError = document.getElementById("formError");

    const resultPanel = document.getElementById("resultPanel");
    const gpaValue = document.getElementById("gpaValue");
    const gpaHeading = document.getElementById("gpaHeading");
    const gpaMessage = document.getElementById("gpaMessage");
    const courseCount = document.getElementById("courseCount");
    const totalCredits = document.getElementById("totalCredits");

    const themeToggle = document.getElementById("themeToggle");

    const menuToggle = document.getElementById("menuToggle");
    const mobileNav = document.getElementById("mobileNav");

    const year = document.getElementById("year");


    // ==========================================
    // GRADE POINT SCALE
    // ==========================================

    const gradePoints = {
        "A+": 4.0,
        "A": 4.0,
        "A-": 3.7,
        "B+": 3.3,
        "B": 3.0,
        "B-": 2.7,
        "C+": 2.3,
        "C": 2.0,
        "C-": 1.7,
        "D+": 1.3,
        "D": 1.0,
        "D-": 0.7,
        "F": 0.0
    };


    // ==========================================
    // CURRENT YEAR
    // ==========================================

    if (year) {
        year.textContent = new Date().getFullYear();
    }


    // ==========================================
    // CREATE COURSE ROW
    // ==========================================

    function createCourseRow() {

        const row = document.createElement("div");

        row.className = "course-row";

        row.innerHTML = `
            <div class="course-field">
                <label>
                    Course Name
                </label>

                <input
                    type="text"
                    class="course-name"
                    placeholder="e.g. Mathematics"
                >
            </div>

            <div class="course-field">
                <label>
                    Credit Hours
                </label>

                <input
                    type="number"
                    class="course-credit"
                    min="0.5"
                    max="20"
                    step="0.5"
                    placeholder="3"
                >
            </div>

            <div class="course-field">
                <label>
                    Grade
                </label>

                <select class="course-grade">
                    <option value="">Select Grade</option>
                    <option value="A+">A+ — 4.0</option>
                    <option value="A">A — 4.0</option>
                    <option value="A-">A- — 3.7</option>
                    <option value="B+">B+ — 3.3</option>
                    <option value="B">B — 3.0</option>
                    <option value="B-">B- — 2.7</option>
                    <option value="C+">C+ — 2.3</option>
                    <option value="C">C — 2.0</option>
                    <option value="C-">C- — 1.7</option>
                    <option value="D+">D+ — 1.3</option>
                    <option value="D">D — 1.0</option>
                    <option value="D-">D- — 0.7</option>
                    <option value="F">F — 0.0</option>
                </select>
            </div>

            <button
                type="button"
                class="remove-course"
                aria-label="Remove course"
                title="Remove course"
            >
                ×
            </button>
        `;

        // Remove course button
        const removeButton = row.querySelector(".remove-course");

        removeButton.addEventListener("click", function () {

            const rows = courseList.querySelectorAll(".course-row");

            // Keep at least one row
            if (rows.length > 1) {
                row.remove();
            } else {
                row.querySelector(".course-name").value = "";
                row.querySelector(".course-credit").value = "";
                row.querySelector(".course-grade").value = "";
            }

            hideError();
        });

        return row;
    }


    // ==========================================
    // ADD FIRST COURSE
    // ==========================================

    if (courseList) {
        courseList.appendChild(createCourseRow());
    }


    // ==========================================
    // ADD COURSE BUTTON
    // ==========================================

    if (addCourseBtn) {

        addCourseBtn.addEventListener("click", function () {

            const newRow = createCourseRow();

            courseList.appendChild(newRow);

            // Focus course name
            const nameInput = newRow.querySelector(".course-name");

            if (nameInput) {
                nameInput.focus();
            }
        });

    }


    // ==========================================
    // CALCULATE GPA
    // ==========================================

    function calculateGPA() {

        const rows = courseList.querySelectorAll(".course-row");

        let totalQualityPoints = 0;
        let totalCreditHours = 0;
        let validCourses = 0;

        let errors = [];


        rows.forEach(function (row, index) {

            const courseName = row.querySelector(".course-name");
            const creditInput = row.querySelector(".course-credit");
            const gradeSelect = row.querySelector(".course-grade");

            const name = courseName.value.trim();
            const credits = parseFloat(creditInput.value);
            const grade = gradeSelect.value;


            // Empty row
            if (
                name === "" &&
                creditInput.value === "" &&
                grade === ""
            ) {
                return;
            }


            // Validate credit hours
            if (
                isNaN(credits) ||
                credits <= 0 ||
                credits > 20
            ) {

                errors.push(
                    "Course " + (index + 1) +
                    ": Enter valid credit hours."
                );

                creditInput.classList.add("input-error");

                return;

            } else {

                creditInput.classList.remove("input-error");

            }


            // Validate grade
            if (!grade || gradePoints[grade] === undefined) {

                errors.push(
                    "Course " + (index + 1) +
                    ": Please select a grade."
                );

                gradeSelect.classList.add("input-error");

                return;

            } else {

                gradeSelect.classList.remove("input-error");

            }


            // Calculate quality points
            const points = gradePoints[grade];

            totalQualityPoints += credits * points;

            totalCreditHours += credits;

            validCourses++;

        });


        // ==========================================
        // SHOW ERROR
        // ==========================================

        if (errors.length > 0) {

            showError(errors[0]);

            if (resultPanel) {
                resultPanel.hidden = true;
            }

            return;

        }


        // ==========================================
        // NO COURSES
        // ==========================================

        if (validCourses === 0 || totalCreditHours === 0) {

            showError(
                "Please add at least one course with credit hours and a grade."
            );

            if (resultPanel) {
                resultPanel.hidden = true;
            }

            return;
        }


        // ==========================================
        // GPA FORMULA
        // ==========================================

        const gpa = totalQualityPoints / totalCreditHours;


        // ==========================================
        // DISPLAY RESULT
        // ==========================================

        gpaValue.textContent = gpa.toFixed(2);

        courseCount.textContent = validCourses;

        totalCredits.textContent = formatNumber(totalCreditHours);

        gpaHeading.textContent = getGPAHeading(gpa);

        gpaMessage.textContent = getGPAMessage(gpa);

        resultPanel.hidden = false;

        hideError();


        // Scroll to result
        setTimeout(function () {

            resultPanel.scrollIntoView({
                behavior: "smooth",
                block: "nearest"
            });

        }, 100);

    }


    // ==========================================
    // GPA HEADING
    // ==========================================

    function getGPAHeading(gpa) {

        if (gpa >= 3.7) {
            return "Excellent GPA";
        }

        if (gpa >= 3.3) {
            return "Very Good GPA";
        }

        if (gpa >= 3.0) {
            return "Good GPA";
        }

        if (gpa >= 2.5) {
            return "Satisfactory GPA";
        }

        if (gpa >= 2.0) {
            return "Needs Improvement";
        }

        return "Low GPA";
    }


    // ==========================================
    // GPA MESSAGE
    // ==========================================

    function getGPAMessage(gpa) {

        if (gpa >= 3.7) {
            return "Excellent work! Your GPA is in a strong academic range.";
        }

        if (gpa >= 3.3) {
            return "Very good! You are maintaining a strong GPA.";
        }

        if (gpa >= 3.0) {
            return "Good job! Your GPA is solid, with room to improve further.";
        }

        if (gpa >= 2.5) {
            return "Your GPA is satisfactory. Focus on your lower grades to improve it.";
        }

        if (gpa >= 2.0) {
            return "Your GPA has room for improvement. Focus on your upcoming courses.";
        }

        return "Your GPA is currently low. Consider reviewing your study strategy and seeking academic support.";
    }


    // ==========================================
    // FORMAT CREDIT HOURS
    // ==========================================

    function formatNumber(number) {

        if (Number.isInteger(number)) {
            return number.toString();
        }

        return number.toFixed(1);
    }


    // ==========================================
    // SHOW ERROR
    // ==========================================

    function showError(message) {

        if (!formError) {
            return;
        }

        formError.textContent = message;

        formError.hidden = false;
    }


    // ==========================================
    // HIDE ERROR
    // ==========================================

    function hideError() {

        if (!formError) {
            return;
        }

        formError.textContent = "";

        formError.hidden = true;

    }


    // ==========================================
    // FORM SUBMIT
    // ==========================================

    if (gpaForm) {

        gpaForm.addEventListener("submit", function (event) {

            event.preventDefault();

            calculateGPA();

        });

    }


    // ==========================================
    // RESET / CLEAR
    // ==========================================

    if (resetButton) {

        resetButton.addEventListener("click", function () {

            // Wait until browser reset finishes
            setTimeout(function () {

                courseList.innerHTML = "";

                courseList.appendChild(createCourseRow());

                hideError();

                resultPanel.hidden = true;

                gpaValue.textContent = "0.00";

                courseCount.textContent = "0";

                totalCredits.textContent = "0";

                gpaHeading.textContent = "4.0 scale";

                gpaMessage.textContent =
                    "Add your courses to calculate your GPA.";

            }, 0);

        });

    }


    // ==========================================
    // DARK MODE
    // ==========================================

    if (themeToggle) {

        const savedTheme = localStorage.getItem("theme");

        if (savedTheme === "dark") {

            document.documentElement.setAttribute(
                "data-theme",
                "dark"
            );

        }


        themeToggle.addEventListener("click", function () {

            const currentTheme =
                document.documentElement.getAttribute("data-theme");


            if (currentTheme === "dark") {

                document.documentElement.removeAttribute(
                    "data-theme"
                );

                localStorage.setItem("theme", "light");

            } else {

                document.documentElement.setAttribute(
                    "data-theme",
                    "dark"
                );

                localStorage.setItem("theme", "dark");

            }

        });

    }


    // ==========================================
    // MOBILE MENU
    // ==========================================

    if (menuToggle && mobileNav) {

        menuToggle.addEventListener("click", function () {

            const isOpen =
                menuToggle.getAttribute("aria-expanded") === "true";


            menuToggle.setAttribute(
                "aria-expanded",
                String(!isOpen)
            );


            mobileNav.hidden = isOpen;

        });


        // Close mobile menu when a link is clicked
        const mobileLinks =
            mobileNav.querySelectorAll("a");


        mobileLinks.forEach(function (link) {

            link.addEventListener("click", function () {

                mobileNav.hidden = true;

                menuToggle.setAttribute(
                    "aria-expanded",
                    "false"
                );

            });

        });

    }


    // ==========================================
    // REMOVE ERROR WHEN USER CHANGES INPUT
    // ==========================================

    if (courseList) {

        courseList.addEventListener("input", function (event) {

            if (
                event.target.classList.contains("course-credit")
            ) {
                event.target.classList.remove("input-error");
                hideError();
            }

        });


        courseList.addEventListener("change", function (event) {

            if (
                event.target.classList.contains("course-grade")
            ) {
                event.target.classList.remove("input-error");
                hideError();
            }

        });

    }

});