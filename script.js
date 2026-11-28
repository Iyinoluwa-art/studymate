
/* =========================================
   STUDYMATE
   COMPLETE MAIN JAVASCRIPT
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    "use strict";

    // =====================================
    // 1. APPLICATION DATA
    // =====================================

    const STORAGE_KEY = "studymate_data_v1";

    const defaultData = {
        tasks: [
            {
                id: 1,
                title: "Revise Biology: Cell Structure",
                subject: "Biology",
                date: todayString(),
                completed: false
            },
            {
                id: 2,
                title: "Practise Mathematics questions",
                subject: "Mathematics",
                date: todayString(),
                completed: false
            },
            {
                id: 3,
                title: "Read Chemistry notes",
                subject: "Chemistry",
                date: todayString(),
                completed: false
            }
        ],

        flashcards: [
            {
                id: 1,
                subject: "Biology",
                question: "What is the basic structural and functional unit of life?",
                answer: "The cell."
            },
            {
                id: 2,
                subject: "Biology",
                question: "Which organelle is responsible for producing most of the energy in a cell?",
                answer: "The mitochondrion."
            },
            {
                id: 3,
                subject: "Chemistry",
                question: "What is the chemical symbol for sodium?",
                answer: "Na."
            },
            {
                id: 4,
                subject: "Physics",
                question: "What is the SI unit of force?",
                answer: "The newton (N)."
            },
            {
                id: 5,
                subject: "Mathematics",
                question: "What is the sum of the angles in a triangle?",
                answer: "180 degrees."
            }
        ],

        notes: [],

        sessions: 0,

        quizScores: [],

        theme: "light"
    };


    function todayString() {
        const date = new Date();

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }


    function loadData() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);

            if (!saved) {
                return JSON.parse(JSON.stringify(defaultData));
            }

            const parsed = JSON.parse(saved);

            return {
                ...defaultData,
                ...parsed,
                tasks: Array.isArray(parsed.tasks)
                    ? parsed.tasks : defaultData.tasks,

                flashcards: Array.isArray(parsed.flashcards)
                    ? parsed.flashcards : defaultData.flashcards,

                notes: Array.isArray(parsed.notes)
                    ? parsed.notes : [],

                quizScores: Array.isArray(parsed.quizScores)
                    ? parsed.quizScores : [],

                sessions: Number.isFinite(parsed.sessions)
                    ? Math.max(0, parsed.sessions) : 0,

                theme: parsed.theme === "dark"
                    ? "dark" : "light"
            };

        } catch (error) {
            console.error("Could not load saved data:", error);

            return JSON.parse(JSON.stringify(defaultData));
        }
    }


    let appData = loadData();


    function saveData() {
        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(appData)
            );

            return true;

        } catch (error) {
            console.error("Could not save data:", error);

            showToast("Unable to save. Browser storage may be full.");

            return false;
        }
    }


    function createId() {
        return Date.now() + Math.floor(Math.random() * 10000);
    }


    // =====================================
    // 2. DOM ELEMENTS
    // =====================================

    const $ = (selector) => document.querySelector(selector);

    const $$ = (selector) => document.querySelectorAll(selector);


    const sidebar = $("#sidebar");
    const overlay = $("#sidebarOverlay");
    const menuToggle = $("#menuToggle");

    const modalBackdrop = $("#modalBackdrop");
    const modalTitle = $("#modalTitle");
    const modalFields = $("#modalFields");
    const modalForm = $("#modalForm");

    const toast = $("#toast");
    const toastMessage = $("#toastMessage");


    // =====================================
    // 3. GENERAL UTILITIES
    // =====================================

    let toastTimeout;


    function showToast(message) {
        toastMessage.textContent = message;

        toast.classList.add("show");

        clearTimeout(toastTimeout);

        toastTimeout = setTimeout(() => {
            toast.classList.remove("show");
        }, 2600);
    }


    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);
    }


    function formatDate(dateString) {
        if (!dateString) return "No date";

        const date = new Date(dateString + "T00:00:00");

        if (Number.isNaN(date.getTime())) {
            return "No date";
        }

        return date.toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }


    function getAverage() {
        if (!appData.quizScores.length) return 0;

        const total = appData.quizScores.reduce(
            (sum, score) => sum + score,
            0
        );

        return Math.round(total / appData.quizScores.length);
    }


    function renderIcons() {
        if (window.lucide) {
            lucide.createIcons();
        }
    }


    // =====================================
    // 4. INITIALISE THE WEBSITE
    // =====================================

    function initialise() {

        applyTheme();

        $("#currentDate").textContent =
            new Date().toLocaleDateString("en-GB", {
                weekday: "short",
                day: "numeric",
                month: "short",
                year: "numeric"
            });

        $("#footerYear").textContent =
            new Date().getFullYear();

        setupNavigation();

        setupModal();

        setupTasks();

        setupFlashcards();

        setupQuizzes();

        setupFocusTimer();

        setupNotes();

        setupTheme();

        setupGeneralButtons();

        renderAll();

        renderIcons();
    }


    // =====================================
    // 5. NAVIGATION
    // =====================================

    const pageNames = {
        dashboard: "Dashboard",
        planner: "Study Planner",
        subjects: "My Subjects",
        flashcards: "Flashcards",
        quizzes: "Practice Quizzes",
        focus: "Focus Room",
        notes: "My Notes",
        progress: "Progress Tracker"
    };


    function navigateTo(sectionName) {

        const target = document.getElementById(sectionName);

        if (!target || !target.classList.contains("page-section")) {
            return;
        }

        $$(".page-section").forEach(section => {
            section.classList.remove("active");
        });

        target.classList.add("active");

        $$(".nav-link").forEach(link => {
            link.classList.toggle(
                "active",
                link.dataset.section === sectionName
            );
        });

        $("#pageTitle").textContent =
            pageNames[sectionName] || "Dashboard";

        closeSidebar();

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

        renderIcons();
    }


    function setupNavigation() {

        $$(".nav-link").forEach(link => {

            link.addEventListener("click", event => {

                event.preventDefault();

                navigateTo(link.dataset.section);

                history.replaceState(
                    null,
                    "",
                    "#" + link.dataset.section
                );

            });

        });


        $$("[data-go]").forEach(button => {

            button.addEventListener("click", () => {

                const destination = button.dataset.go;

                navigateTo(destination);

                history.replaceState(
                    null,
                    "",
                    "#" + destination
                );

            });

        });


        const initialPage =
            window.location.hash.replace("#", "");

        if (pageNames[initialPage]) {
            navigateTo(initialPage);
        }
    }


    function openSidebar() {
        sidebar.classList.add("open");
        overlay.classList.add("show");
    }


    function closeSidebar() {
        sidebar.classList.remove("open");
        overlay.classList.remove("show");
    }


    menuToggle.addEventListener("click", openSidebar);

    overlay.addEventListener("click", closeSidebar);


    // =====================================
    // 6. MODAL SYSTEM
    // =====================================

    let modalCallback = null;


    function openModal(title, fields, callback) {

        modalTitle.textContent = title;

        modalFields.innerHTML = fields;

        modalCallback = callback;

        modalBackdrop.classList.remove("hidden");

        const firstInput = modalFields.querySelector(
            "input, textarea, select"
        );

        if (firstInput) {
            setTimeout(() => firstInput.focus(), 50);
        }
    }


    function closeModal() {

        modalBackdrop.classList.add("hidden");

        modalForm.reset();

        modalFields.innerHTML = "";

        modalCallback = null;
    }


    function setupModal() {

        $("#closeModal").addEventListener("click", closeModal);

        $("#cancelModal").addEventListener("click", closeModal);


        modalBackdrop.addEventListener("click", event => {

            if (event.target === modalBackdrop) {
                closeModal();
            }

        });


        document.addEventListener("keydown", event => {

            if (
                event.key === "Escape" &&
                !modalBackdrop.classList.contains("hidden")
            ) {
                closeModal();
            }

        });


        modalForm.addEventListener("submit", event => {

            event.preventDefault();

            if (!modalCallback) return;

            const formData = new FormData(modalForm);

            const result = modalCallback(formData);

            if (result !== false) {
                closeModal();
                renderAll();
                renderIcons();
            }

        });

    }


    function field(name, label, placeholder, value = "", type = "text") {

        return `
            <div class="form-group">
                <label for="field-${name}">${label}</label>
                <input
                    id="field-${name}"
                    name="${name}"
                    type="${type}"
                    placeholder="${placeholder}"
                    value="${escapeHTML(value)}"
                    required
                >
            </div>
        `;
    }


    function textareaField(name, label, placeholder, value = "") {

        return `
            <div class="form-group">
                <label for="field-${name}">${label}</label>
                <textarea
                    id="field-${name}"
                    name="${name}"
                    placeholder="${placeholder}"
                    required
                >${escapeHTML(value)}</textarea>
            </div>
        `;
    }


    function subjectField() {

        const subjects = [
            "Biology",
            "Chemistry",
            "Physics",
            "Mathematics",
            "English",
            "Government",
            "Economics",
            "Literature",
            "Other"
        ];

        return `
            <div class="form-group">
                <label for="field-subject">Subject</label>
                <select id="field-subject" name="subject" required>
                    ${subjects.map(subject => `
                        <option value="${subject}">
                            ${subject}
                        </option>
                    `).join("")}
                </select>
            </div>
        `;
    }


    // =====================================
    // 7. STUDY PLANNER
    // =====================================

    let currentFilter = "all";


    function setupTasks() {

        $("#addTaskButton").addEventListener("click", addTaskModal);


        $("#taskFilters").addEventListener("click", event => {

            const button = event.target.closest("[data-filter]");

            if (!button) return;

            currentFilter = button.dataset.filter;

            $$(".filter-button").forEach(filter => {
                filter.classList.toggle(
                    "active",
                    filter === button
                );
            });

            renderTasks();

        });


        $("#plannerList").addEventListener("change", event => {

            if (!event.target.matches(".task-check")) return;

            toggleTask(Number(event.target.dataset.id));

        });


        $("#plannerList").addEventListener("click", event => {

            const deleteButton = event.target.closest("[data-delete-task]");

            if (!deleteButton) return;

            deleteTask(Number(deleteButton.dataset.deleteTask));

        });


        $("#dashboardTasks").addEventListener("change", event => {

            if (!event.target.matches(".task-check")) return;

            toggleTask(Number(event.target.dataset.id));

        });

    }


    function addTaskModal() {

        openModal(
            "Create a study task",

            field("title", "Task name", "e.g. Revise Biology") +

            subjectField() +

            field("date", "Study date", "", todayString(), "date"),

            formData => {

                const title = formData.get("title").trim();

                if (!title) return false;

                appData.tasks.push({
                    id: createId(),
                    title,
                    subject: formData.get("subject"),
                    date: formData.get("date"),
                    completed: false
                });

                saveData();

                showToast("Study task created!");

            }
        );

    }


    function toggleTask(id) {

        const task = appData.tasks.find(item => item.id === id);

        if (!task) return;

        task.completed = !task.completed;

        saveData();

        renderAll();

        showToast(
            task.completed
                ? "Task completed. Well done!"
                : "Task marked as pending."
        );

    }


    function deleteTask(id) {

        appData.tasks = appData.tasks.filter(
            task => task.id !== id
        );

        saveData();

        renderAll();

        showToast("Task deleted.");

    }


    function taskHTML(task) {

        return `
            <div class="task-item ${task.completed ? "completed-task" : ""}">

                <input
                    type="checkbox"
                    class="task-check"
                    data-id="${task.id}"
                    ${task.completed ? "checked" : ""}
                    aria-label="Complete ${escapeHTML(task.title)}"
                >

                <div class="task-details">
                    <strong>${escapeHTML(task.title)}</strong>
                    <span>
                        ${escapeHTML(task.subject)}
                        · ${formatDate(task.date)}
                    </span>
                </div>

                <span class="task-status ${task.completed ? "completed" : ""}">
                    ${task.completed ? "Done" : "Pending"}
                </span>

            </div>
        `;
    }


    function renderTasks() {

        const filtered = appData.tasks.filter(task => {

            if (currentFilter === "pending") {
                return !task.completed;
            }

            if (currentFilter === "completed") {
                return task.completed;
            }

            return true;

        });


        $("#taskCount").textContent =
            `${appData.tasks.length} tasks`;


        $("#plannerList").innerHTML = filtered.length

            ? filtered
                .sort((a, b) => a.date.localeCompare(b.date))
                .map(task => `
                    <div class="planner-item ${task.completed ? "completed-task" : ""}">

                        <input
                            type="checkbox"
                            class="task-check"
                            data-id="${task.id}"
                            ${task.completed ? "checked" : ""}
                            aria-label="Complete task"
                        >

                        <div class="task-details">
                            <strong>${escapeHTML(task.title)}</strong>
                            <span>${escapeHTML(task.subject)} · ${formatDate(task.date)}</span>
                        </div>

                        <span class="task-status ${task.completed ? "completed" : ""}">
                            ${task.completed ? "Completed" : "Pending"}
                        </span>

                        <button
                            class="delete-task"
                            data-delete-task="${task.id}"
                            aria-label="Delete task"
                        >
                            <i data-lucide="trash-2"></i>
                        </button>

                    </div>
                `).join("")

            : `<div class="empty-state">No tasks in this category yet.</div>`;


        const todayTasks = appData.tasks.filter(
            task => task.date === todayString()
        );


        $("#dashboardTasks").innerHTML = todayTasks.length

            ? todayTasks.map(taskHTML).join("")

            : `<div class="empty-state">
                No tasks scheduled for today.
                <br>Enjoy your day or plan something new!
            </div>`;


        const completedToday = todayTasks.filter(
            task => task.completed
        ).length;


        const percentage = todayTasks.length

            ? Math.round(
                (completedToday / todayTasks.length) * 100
            )

            : 0;


        $("#goalPercentage").textContent = percentage + "%";

        $("#goalProgress").style.width = percentage + "%";

        $("#goalDescription").textContent = todayTasks.length

            ? `${completedToday} of ${todayTasks.length} tasks completed today.`

            : "Add a study task to begin tracking your daily progress.";

    }


    // =====================================
    // 8. SUBJECTS
    // =====================================

    const subjects = [
        {
            name: "Mathematics",
            description: "Practise calculations, formulas and problem-solving.",
            icon: "calculator",
            color: "purple"
        },
        {
            name: "Biology",
            description: "Explore living organisms and biological processes.",
            icon: "dna",
            color: "green"
        },
        {
            name: "Chemistry",
            description: "Understand matter, reactions and chemical principles.",
            icon: "flask-conical",
            color: "orange"
        },
        {
            name: "Physics",
            description: "Learn about energy, motion and the physical world.",
            icon: "atom",
            color: "blue"
        },
        {
            name: "English",
            description: "Develop grammar, comprehension and communication.",
            icon: "languages",
            color: "purple"
        },
        {
            name: "Government",
            description: "Study political systems and civic responsibilities.",
            icon: "landmark",
            color: "green"
        },
        {
            name: "Economics",
            description: "Explore markets, resources and economic systems.",
            icon: "chart-no-axes-combined",
            color: "orange"
        },
        {
            name: "Literature",
            description: "Analyse literary works, themes and characters.",
            icon: "book-open",
            color: "blue"
        },
        {
            name: "General Studies",
            description: "Organise additional topics and learning materials.",
            icon: "graduation-cap",
            color: "purple"
        }
    ];


    function renderSubjects() {

        const html = subjects.map(subject => {

            const taskCount = appData.tasks.filter(
                task => task.subject === subject.name
            ).length;

            const card = `
                <article class="subject-card">

                    <span class="subject-symbol ${subject.color}">
                        <i data-lucide="${subject.icon}"></i>
                    </span>

                    <h3>${subject.name}</h3>

                    <p>${subject.description}</p>

                    <div class="subject-meta">
                        <span>${taskCount} study tasks</span>
                        <span>StudyMate</span>
                    </div>

                </article>
            `;

            return card;

        }).join("");


        $("#subjectGrid").innerHTML = html;


        $("#dashboardSubjects").innerHTML =
            subjects.slice(0, 4).map(subject => {

                const count = appData.tasks.filter(
                    task => task.subject === subject.name
                ).length;

                return `
                    <div class="task-item">

                        <span class="subject-symbol ${subject.color}" style="width:33px;height:33px;margin:0;">
                            <i data-lucide="${subject.icon}"></i>
                        </span>

                        <div class="task-details">
                            <strong>${subject.name}</strong>
                            <span>${count} study tasks</span>
                        </div>

                    </div>
                `;

            }).join("");

    }


    // =====================================
    // 9. FLASHCARDS
    // =====================================

    let flashcardIndex = 0;

    let flashcardFlipped = false;


    function setupFlashcards() {

        $("#addFlashcardButton").addEventListener(
            "click",
            addFlashcardModal
        );


        $("#flashcardDisplay").addEventListener(
            "click",
            flipFlashcard
        );


        $("#flashcardDisplay").addEventListener(
            "keydown",
            event => {

                if (
                    event.key === "Enter" ||
                    event.key === " "
                ) {

                    event.preventDefault();

                    flipFlashcard();

                }

            }
        );


        $("#previousCard").addEventListener("click", () => {
            changeFlashcard(-1);
        });


        $("#nextCard").addEventListener("click", () => {
            changeFlashcard(1);
        });

    }


    function addFlashcardModal() {

        openModal(
            "Create a flashcard",

            subjectField() +

            textareaField(
                "question",
                "Question",
                "Enter your question"
            ) +

            textareaField(
                "answer",
                "Answer",
                "Enter the correct answer"
            ),

            formData => {

                const question = formData.get("question").trim();
                const answer = formData.get("answer").trim();

                if (!question || !answer) return false;

                appData.flashcards.push({
                    id: createId(),
                    subject: formData.get("subject"),
                    question,
                    answer
                });

                flashcardIndex = appData.flashcards.length - 1;

                flashcardFlipped = false;

                saveData();

                showToast("Flashcard created!");

            }
        );

    }


    function flipFlashcard() {

        if (!appData.flashcards.length) return;

        flashcardFlipped = !flashcardFlipped;

        renderFlashcard();

    }


    function changeFlashcard(direction) {

        if (!appData.flashcards.length) return;

        flashcardIndex = (
            flashcardIndex + direction + appData.flashcards.length
        ) % appData.flashcards.length;

        flashcardFlipped = false;

        renderFlashcard();

    }


    function renderFlashcard() {

        const cards = appData.flashcards;

        const display = $("#flashcardDisplay");


        if (!cards.length) {

            $("#flashcardCounter").textContent = "0 / 0";

            $("#flashcardText").textContent =
                "Create your first flashcard to begin revising.";

            $("#flashcardLabel").textContent = "WELCOME";

            display.style.opacity = "1";

            $("#previousCard").disabled = true;

            $("#nextCard").disabled = true;

            return;
        }


        const card = cards[flashcardIndex];


        $("#flashcardCounter").textContent =
            `${flashcardIndex + 1} / ${cards.length}`;


        $("#flashcardText").textContent = flashcardFlipped
            ? card.answer
            : card.question;


        $("#flashcardLabel").textContent = flashcardFlipped
            ? "ANSWER"
            : card.subject.toUpperCase();


        $("#previousCard").disabled = false;

        $("#nextCard").disabled = false;

    }


    // =====================================
    // 10. QUIZ SYSTEM
    // =====================================

    const quizQuestions = [

        {
            question: "Which organelle is commonly known as the powerhouse of the cell?",
            options: [
                "Ribosome",
                "Mitochondrion",
                "Nucleus",
                "Vacuole"
            ],
            answer: 1,
            explanation: "The mitochondrion is the main site of aerobic respiration and ATP production."
        },

        {
            question: "What is the SI unit of force?",
            options: [
                "Joule",
                "Watt",
                "Newton",
                "Pascal"
            ],
            answer: 2,
            explanation: "Force is measured in newtons (N)."
        },

        {
            question: "What is the chemical symbol for potassium?",
            options: [
                "P",
                "Po",
                "K",
                "Pt"
            ],
            answer: 2,
            explanation: "Potassium has the chemical symbol K."
        },

        {
            question: "What is the value of 12 × 8?",
            options: [
                "84",
                "96",
                "108",
                "88"
            ],
            answer: 1,
            explanation: "12 multiplied by 8 equals 96."
        },

        {
            question: "Which part of a plant is primarily responsible for absorbing water from the soil?",
            options: [
                "Flower",
                "Stem",
                "Leaf",
                "Root"
            ],
            answer: 3,
            explanation: "Root hairs absorb water and dissolved mineral salts from the soil."
        }

    ];


    let quizIndex = 0;

    let quizScore = 0;

    let answerSelected = false;


    function setupQuizzes() {

        $("#startQuizButton").addEventListener(
            "click",
            startQuiz
        );


        $("#nextQuestionButton").addEventListener(
            "click",
            nextQuestion
        );


        $("#restartQuizButton").addEventListener(
            "click",
            startQuiz
        );

    }


    function startQuiz() {

        quizIndex = 0;

        quizScore = 0;

        answerSelected = false;

        $("#quizIntro").classList.add("hidden");

        $("#quizResult").classList.add("hidden");

        $("#quizContainer").classList.remove("hidden");

        renderQuestion();

    }


    function renderQuestion() {

        const question = quizQuestions[quizIndex];

        answerSelected = false;


        $("#questionCounter").textContent =
            `Question ${quizIndex + 1} of ${quizQuestions.length}`;


        $("#quizScore").textContent =
            `Score: ${quizScore}`;


        $("#quizProgress").style.width =
            `${(quizIndex / quizQuestions.length) * 100}%`;


        $("#questionText").textContent = question.question;


        $("#quizFeedback").textContent = "";


        $("#nextQuestionButton").classList.add("hidden");


        $("#nextQuestionButton").textContent =
            quizIndex === quizQuestions.length - 1
                ? "View results"
                : "Next question";


        $("#quizOptions").innerHTML = question.options.map(
            (option, index) => `
                <button
                    class="quiz-option"
                    data-answer="${index}"
                >
                    ${String.fromCharCode(65 + index)}.
                    ${escapeHTML(option)}
                </button>
            `
        ).join("");


        $("#quizOptions").onclick = event => {

            const button = event.target.closest("[data-answer]");

            if (!button || answerSelected) return;

            selectAnswer(Number(button.dataset.answer));

        };

    }


    function selectAnswer(selectedIndex) {

        answerSelected = true;

        const question = quizQuestions[quizIndex];

        const buttons = $$(".quiz-option");


        if (selectedIndex === question.answer) {

            quizScore++;

            $("#quizFeedback").textContent =
                "Correct! " + question.explanation;

        } else {

            $("#quizFeedback").textContent =
                "Not quite. " +
                question.explanation;

        }


        buttons.forEach((button, index) => {

            button.disabled = true;

            if (index === question.answer) {
                button.classList.add("correct");
            }

            if (
                index === selectedIndex &&
                selectedIndex !== question.answer
            ) {
                button.classList.add("incorrect");
            }

        });


        $("#quizScore").textContent =
            `Score: ${quizScore}`;


        $("#nextQuestionButton").classList.remove("hidden");

    }


    function nextQuestion() {

        quizIndex++;

        if (quizIndex < quizQuestions.length) {

            renderQuestion();

        } else {

            finishQuiz();

        }

    }


    function finishQuiz() {

        const percentage = Math.round(
            (quizScore / quizQuestions.length) * 100
        );


        appData.quizScores.push(percentage);

        saveData();


        $("#quizContainer").classList.add("hidden");

        $("#quizResult").classList.remove("hidden");


        $("#quizProgress").style.width = "100%";


        $("#resultScore").textContent = percentage + "%";


        let message;

        if (percentage === 100) {

            message = "Outstanding! You answered every question correctly.";

        } else if (percentage >= 80) {

            message = "Excellent work! You have a strong understanding of these topics.";

        } else if (percentage >= 60) {

            message = "Good effort! Review the questions you missed and keep practising.";

        } else {

            message = "Every attempt is a learning opportunity. Revise the topics and try again.";

        }


        $("#resultMessage").textContent = message;


        renderAll();

        showToast("Quiz result saved!");

    }


    // =====================================
    // 11. POMODORO FOCUS TIMER
    // =====================================

    let timerDuration = 25 * 60;

    let timerRemaining = timerDuration;

    let timerInterval = null;

    let timerRunning = false;


    function setupFocusTimer() {

        $$(".focus-mode").forEach(button => {

            button.addEventListener("click", () => {

                stopTimer();

                $$(".focus-mode").forEach(mode => {
                    mode.classList.remove("active");
                });

                button.classList.add("active");

                timerDuration =
                    Number(button.dataset.minutes) * 60;

                timerRemaining = timerDuration;

                updateTimerDisplay();

            });

        });


        $("#timerStart").addEventListener(
            "click",
            toggleTimer
        );


        $("#timerReset").addEventListener("click", () => {

            stopTimer();

            timerRemaining = timerDuration;

            updateTimerDisplay();

        });


        updateTimerDisplay();

    }


    function toggleTimer() {

        if (timerRunning) {

            stopTimer();

            return;

        }


        if (timerRemaining <= 0) {
            timerRemaining = timerDuration;
        }


        timerRunning = true;


        $("#timerStart").innerHTML =
            '<i data-lucide="pause"></i> Pause';


        $("#timerStatus").textContent = "STAY FOCUSED";


        timerInterval = setInterval(() => {

            timerRemaining--;

            updateTimerDisplay();


            if (timerRemaining <= 0) {

                stopTimer();

                const activeMode = $(".focus-mode.active");

                const isFocus =
                    activeMode.dataset.minutes === "25";


                if (isFocus) {

                    appData.sessions++;

                    saveData();

                    renderAll();

                    showToast("Focus session completed! Great work.");

                } else {

                    showToast("Your break is over. Ready to continue?");

                }


                $("#timerStatus").textContent = "TIME COMPLETE";

                $("#timerSubtext").textContent = "Well done!";

            }

        }, 1000);


        renderIcons();

    }


    function stopTimer() {

        clearInterval(timerInterval);

        timerInterval = null;

        timerRunning = false;


        $("#timerStart").innerHTML =
            '<i data-lucide="play"></i> Start';


        renderIcons();

    }


    function updateTimerDisplay() {

        const minutes = Math.floor(timerRemaining / 60);

        const seconds = timerRemaining % 60;


        $("#timerDisplay").textContent =
            `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;


        if (!timerRunning && timerRemaining === timerDuration) {

            $("#timerStatus").textContent = "TIME TO FOCUS";

            $("#timerSubtext").textContent = "Stay consistent.";

        }

    }


    // =====================================
    // 12. NOTES SYSTEM
    // =====================================

    function setupNotes() {

        $("#newNoteButton").addEventListener(
            "click",
            () => openNoteModal()
        );


        $("#notesGrid").addEventListener("click", event => {

            const editButton = event.target.closest("[data-edit-note]");

            const deleteButton = event.target.closest("[data-delete-note]");


            if (editButton) {
                editNote(Number(editButton.dataset.editNote));
            }


            if (deleteButton) {
                deleteNote(Number(deleteButton.dataset.deleteNote));
            }

        });

    }


    function openNoteModal(note = null) {

        const isEditing = Boolean(note);


        openModal(

            isEditing ? "Edit your note" : "Create a new note",


            field(
                "title",
                "Note title",
                "Enter a title",
                note ? note.title : ""
            ) +

            subjectField() +

            textareaField(
                "content",
                "Note content",
                "Write your study notes here...",
                note ? note.content : ""
            ),


            formData => {

                const title = formData.get("title").trim();

                const content = formData.get("content").trim();


                if (!title || !content) return false;


                if (isEditing) {

                    note.title = title;

                    note.subject = formData.get("subject");

                    note.content = content;

                    note.updatedAt = new Date().toISOString();

                } else {

                    appData.notes.unshift({

                        id: createId(),

                        title,

                        subject: formData.get("subject"),

                        content,

                        updatedAt: new Date().toISOString()

                    });

                }


                saveData();

                showToast(
                    isEditing ? "Note updated!" : "Note saved successfully!"
                );

            }

        );


        if (note) {

            const select = $("#field-subject");

            if (select) {
                select.value = note.subject;
            }

        }

    }


    function editNote(id) {

        const note = appData.notes.find(
            item => item.id === id
        );

        if (note) {
            openNoteModal(note);
        }

    }


    function deleteNote(id) {

        appData.notes = appData.notes.filter(
            note => note.id !== id
        );

        saveData();

        renderNotes();

        showToast("Note deleted.");

    }


    function renderNotes() {

        $("#notesGrid").innerHTML = appData.notes.length

            ? appData.notes.map(note => `

                <article class="note-card">

                    <h3>${escapeHTML(note.title)}</h3>

                    <p>${escapeHTML(note.content)}</p>

                    <div class="note-footer">

                        <span>
                            ${escapeHTML(note.subject)}
                            · ${formatDate(note.updatedAt.slice(0, 10))}
                        </span>

                        <div class="note-actions">

                            <button
                                data-edit-note="${note.id}"
                                aria-label="Edit note"
                            >
                                <i data-lucide="pencil"></i>
                            </button>

                            <button
                                data-delete-note="${note.id}"
                                aria-label="Delete note"
                            >
                                <i data-lucide="trash-2"></i>
                            </button>

                        </div>

                    </div>

                </article>

            `).join("")

            : `
                <div class="content-card empty-state">
                    <i data-lucide="notebook-pen"></i>
                    <br>
                    You have no notes yet.
                    <br>
                    Create your first study note!
                </div>
            `;

    }


    // =====================================
    // 13. THEME MANAGEMENT
    // =====================================

    function applyTheme() {

        const dark = appData.theme === "dark";

        document.body.classList.toggle(
            "dark-theme",
            dark
        );


        $("#themeToggle").innerHTML = dark

            ? '<i data-lucide="sun"></i>'

            : '<i data-lucide="moon"></i>';


        $("#themeToggle").setAttribute(
            "aria-label",
            dark ? "Switch to light theme" : "Switch to dark theme"
        );


        const themeMeta = document.querySelector(
            'meta[name="theme-color"]'
        );

        if (themeMeta) {
            themeMeta.content = dark ? "#101626" : "#151D35";
        }


        renderIcons();

    }


    function setupTheme() {

        $("#themeToggle").addEventListener("click", () => {

            appData.theme =
                appData.theme === "light" ? "dark" : "light";


            saveData();

            applyTheme();

        });

    }


    // =====================================
    // 14. GENERAL BUTTONS
    // =====================================

    function setupGeneralButtons() {

        $("#profileButton").addEventListener("click", () => {

            showToast("Welcome to your StudyMate learning space!");

        });

    }


    // =====================================
    // 15. DASHBOARD AND PROGRESS
    // =====================================

    function renderStatistics() {

        const completed = appData.tasks.filter(
            task => task.completed
        ).length;


        $("#totalSessions").textContent = appData.sessions;

        $("#completedTasks").textContent = completed;

        $("#totalFlashcards").textContent =
            appData.flashcards.length;

        $("#quizAverage").textContent =
            getAverage() + "%";


        $("#progressTasks").textContent = completed;

        $("#progressSessions").textContent =
            appData.sessions;

        $("#progressQuizzes").textContent =
            appData.quizScores.length;

        $("#progressAverage").textContent =
            getAverage() + "%";


        $("#focusSessions").textContent =
            appData.sessions;

    }


    // =====================================
    // 16. RENDER EVERYTHING
    // =====================================

    function renderAll() {

        renderStatistics();

        renderTasks();

        renderSubjects();

        renderFlashcard();

        renderNotes();

        renderIcons();

    }


    // =====================================
    // 17. START APPLICATION
    // =====================================

    initialise();

});
