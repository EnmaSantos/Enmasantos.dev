var currentStudentId = "";
var currentCanvasData = null;
var watchListRows = [];
var watchListView = "global";
var watchListLoaded = false;
var watchListLoading = false;
var personalWatchListKeys = {};
var canMaintainPersonalWatchList = false;
var watchListUpdatedBaseText = "Not loaded.";
var watchListBackendScope = "global";
var onlineStudentsRows = [];
var onlineStudentsLoaded = false;
var onlineStudentsLoading = false;
var canViewWatchList = false;
var canViewManagerPages = false;
var managerOverviewRows = [];
var managerOverviewLoaded = false;
var managerOverviewLoading = false;
var currentAccess = null;
var runtimeConfig = { features: {} };
var canViewAdminPanel = false;
var adminAllUsers = [];
var adminUsers = [];
var adminUsersRequestSequence = 0;
var adminAssignments = [];
var adminActionNoticeTimer = null;
var selectedAdminUserEmail = "";
var adminRoleDefinitions = {};
var pendingDashboardRange = null;
var suppressAuditDateSync = false;
var onlineActivityLoadedStudentId = "";
var onlineActivityRequestSequence = 0;
var onlineActivityTimelineRows = [];
var onlineActivityTimelineExpanded = false;
var expandedOnlineCourseIds = {};
var pendingStudentDestination = null;
var pendingWatchContext = null;
var dashboardRequestSequence = 0;
var auditRequestSequence = 0;
var gradeHistoryRequestSequence = 0;
var currentInterventionData = null;
var coachingEngagementLoadedStudentId = "";
var coachingEngagementRequestSequence = 0;
var impersonationState = null;
var isImpersonating = false;
var impersonationExpiryTimer = null;
var identityTransitionFallbackTimer = null;
var IDENTITY_TRANSITION_STORAGE_KEY = "coachingAuditsIdentityTransition:v1";
var currentPageHelpTopic = "dashboard";
var personalWatchListStateLoaded = false;
var personalWatchListStateLoading = false;
var pageHelpPreviousFocus = null;
var PAGE_HELP_GUIDES = {
    dashboard: {
        eyebrow: "Student report",
        title: "How the Dashboard works",
        intro: "Use the Dashboard to look up one student, review their current Canvas picture, choose the reporting interval, and decide what to discuss next.",
        steps: [
            { title: "Find the student", body: "Enter the student's nine-digit I-Number in Student Search, then select Search." },
            { title: "Choose the right dates", body: "Pick a Canvas term week, or set custom From and Until dates. Select Refresh Dashboard after changing the interval." },
            { title: "Review the coaching picture", body: "Start with the summary, risk reasons, coaching history, course cards, and recoverable missing work. Expand a course when you need details." },
            { title: "Check assignment timing", body: "Select Run Assignment Audit to separate assignments due in the interval into on-time, late, and missing groups." },
            { title: "Protect the next student", body: "Select Clear student before another student can see the screen. This removes the current I-Number and student details immediately." }
        ],
        example: {
            title: "Example: Maya Rivera's weekly check-in",
            description: "Maya's fictional dashboard shows a recent grade drop and two missing assignments, but one missing assignment is still open for submission.",
            facts: [
                { label: "I-Number", value: "900000001" },
                { label: "Course signal", value: "BIO 101: 78%, down 6 points" },
                { label: "Missing work", value: "2 assignments" },
                { label: "Recoverable item", value: "Cell Lab Reflection, 20 points" }
            ],
            outcome: "A coach could review the recoverable-work details shown in the dashboard, ask what blocked completion, and record an outreach or follow-up in Coaching history."
        },
        tips: [
            "This demo uses only synthetic data.",
            "A risk signal supports a coaching conversation; it is not an official academic decision.",
            "If Canvas data is incomplete, the page labels unavailable information instead of treating it as zero."
        ]
    },
    engagement: {
        eyebrow: "Student report",
        title: "How Weekly Coaching Reviews work",
        intro: "This page shows the current weekly rubric and the ratings, rubric notes, and coach comments saved during earlier reviews.",
        steps: [
            { title: "Search for a student", body: "The current review rubric loads automatically on the Dashboard. Open Weekly Reviews for the full history." },
            { title: "Prepare this week's review", body: "Read each current rubric criterion before beginning the coaching conversation." },
            { title: "Review earlier work", body: "Expand a prior week to see saved ratings, criterion notes, and coach comments." },
            { title: "Read a completed review", body: "Expand a previous week to see a sample review and the coach’s comments." }
        ],
        example: {
            title: "Example: Jordan Lee's weekly review",
            description: "Jordan's current rubric is ready for this week's conversation, while prior weeks show the action plan and follow-up notes already recorded by the coach.",
            facts: [
                { label: "I-Number", value: "900000002" },
                { label: "Current review", value: "Week 6" },
                { label: "Prior reviews", value: "2 with saved work" },
                { label: "Rubric evidence", value: "Ratings and criterion notes" }
            ],
            outcome: "A coach could begin the next meeting by checking the previous action plan, then use the current rubric to document the new conversation."
        },
        tips: [
            "Only coach-authored comments are summarized here; student replies are excluded.",
            "This demo uses fictional rubric ratings and comments.",
            "Refresh after changes in Canvas so the newest grade and feedback appear."
        ]
    },
    online: {
        eyebrow: "Student report",
        title: "How Online Activity works",
        intro: "Use Online Activity to interpret Canvas engagement across a student's online courses, including recent activity, assignment behavior, module progress, and explainable risk signals.",
        steps: [
            { title: "Start with the engagement summary", body: "Review the headline, suggested action, active days, recent submissions, missing work, and last meaningful activity." },
            { title: "Compare course cards", body: "Open a course to see activity level, assignment behavior, timing, module requirements, and recent grade movement." },
            { title: "Read the timeline", body: "Use Recent activity to see supported views, participations, submissions, quiz attempts, discussions, and module completions in time order." },
            { title: "Refresh when context changes", body: "Select Refresh Activity after a student submits work or when you need the latest Canvas evidence." }
        ],
        example: {
            title: "Example: Alex Kim is active but stuck",
            description: "Alex's fictional record shows activity on five of the last seven days, but no recent submission and a three-item late or missing streak in one course.",
            facts: [
                { label: "I-Number", value: "900000003" },
                { label: "Active days", value: "5 / 7" },
                { label: "Recent submissions", value: "0" },
                { label: "Pattern", value: "Trying but stuck" }
            ],
            outcome: "Instead of assuming Alex is disengaged, a coach could ask where the coursework becomes confusing and review the next due assignment together."
        },
        tips: [
            "Engagement levels are coaching signals, not official Canvas scores or attendance records.",
            "Canvas analytics are best-effort; use trends and multiple signals rather than one event.",
            "Unavailable evidence is shown as N/A so it is not mistaken for no activity."
        ]
    },
    history: {
        eyebrow: "Student report",
        title: "How Grade History works",
        intro: "Grade History shows how a student's course grades changed across saved daily sample snapshots.",
        steps: [
            { title: "Choose a time grouping", body: "Select Weekly for a broad trend, Daily for detail, Monthly for a longer view, or Custom for a specific date range." },
            { title: "Read the current and prior values", body: "Each course displays available snapshot grades and the direction of change between periods." },
            { title: "Look for sustained movement", body: "Use repeated drops or recoveries to guide questions. One small change may be normal after grading activity." },
            { title: "Connect the trend to evidence", body: "Return to Dashboard or Online Activity to compare the grade movement with missing work, submissions, and recent activity." }
        ],
        example: {
            title: "Example: Sam Patel's three-week trend",
            description: "Sam's fictional math grade moved from 84% to 79% to 73% while missing work increased from zero to three assignments.",
            facts: [
                { label: "I-Number", value: "900000004" },
                { label: "Course", value: "MATH 114" },
                { label: "Three-week change", value: "84% to 73%" },
                { label: "Missing work", value: "0 to 3 items" }
            ],
            outcome: "A coach could ask what changed after the first week, then use the Dashboard to identify which missing assignments are still recoverable."
        },
        tips: [
            "History begins only after daily snapshots have been collected.",
            "A blank period can mean no snapshot was available; it does not automatically mean a zero grade.",
            "Use trends as context for a conversation, not as proof of a student's motivation."
        ]
    },
    onlineStudents: {
        eyebrow: "Roster view",
        title: "How Online Students works",
        intro: "This manager-only roster lists synchronized students whose current academic courses are all identified as online, making it easier to find students who may need online-learning support.",
        steps: [
            { title: "Open the roster", body: "The list loads when you open Online Students. Select Refresh when you need the latest synchronized roster." },
            { title: "Narrow the list", body: "Search by student name or I-Number." },
            { title: "Open a student", body: "Select a row to load that student's report and go directly to Online Activity when it is available." }
        ],
        example: {
            title: "Example: finding an online student",
            description: "A fictional roster includes Maya Rivera, Jordan Lee, and Alex Kim. Searching for \"Alex\" leaves one matching row.",
            facts: [
                { label: "Student", value: "Alex Kim" },
                { label: "I-Number", value: "900000003" },
                { label: "Course format", value: "All current courses online" },
                { label: "Next page", value: "Online Activity" }
            ],
            outcome: "Selecting Alex opens the student report so the coach can review engagement evidence without copying the I-Number manually."
        },
        tips: [
            "This page is a roster shortcut; it does not score or rank students.",
            "Only Access Managers and Super Admins can open this page.",
            "Course format depends on the available Canvas account and enrollment information."
        ]
    },
    watch: {
        eyebrow: "Roster view",
        title: "How the Watch List works",
        intro: "The Watch List helps coaches prioritize students by combining explainable academic and activity signals with follow-up context. Opening the tab loads the current snapshot.",
        steps: [
            { title: "Open the Watch List", body: "Opening the tab loads the current snapshot. Use Refresh to load it again." },
            { title: "Save a student", body: "Search for a student, open their Dashboard, and select Add to My Watchlist. An administrator assignment is not required." },
            { title: "Choose a view", body: "My Watchlist opens first when you have saved students. Coaches can use Assigned for administrator-assigned students; managers can use Global for the full permitted roster." },
            { title: "Filter and sort", body: "Search or filter by risk, signal, pattern, follow-up status, or course. Sort by risk, trend, or name." },
            { title: "Open the evidence", body: "Select a student row to open the Dashboard. The Watch List reasons stay visible in a context banner so you can investigate them." }
        ],
        example: {
            title: "Example: Jordan Lee needs follow-up",
            description: "Jordan's fictional row shows a Concern risk level, a 12-point increase in risk, three missing assignments, and no recorded contact yet.",
            facts: [
                { label: "I-Number", value: "900000002" },
                { label: "Risk index", value: "74 - Concern" },
                { label: "Trend", value: "+12 in 7 days" },
                { label: "Pattern", value: "Disconnected" }
            ],
            outcome: "A coach could filter to New / no contact, open Jordan's row, verify the reasons on the Dashboard, then record outreach and a follow-up date."
        },
        tips: [
            "Risk is a prioritization signal, not a diagnosis or final decision.",
            "Verify the listed reasons in the student report before taking action.",
            "The Global and personal views may differ based on your role and permissions."
        ]
    },
    manager: {
        eyebrow: "Supervisor view",
        title: "How Manager Overview works",
        intro: "Manager Overview gives Access Managers and Super Admins a quick workload and follow-up summary for Coach accounts without exposing coaching-note text.",
        steps: [
            { title: "Start with the totals", body: "Review active coaches, active coach-student assignment records, coaching activity recorded in the last 30 days, and open follow-ups." },
            { title: "Scan the coach table", body: "Compare workload counts, open or overdue follow-ups, and the date of each coach's latest recorded activity." },
            { title: "Find one coach", body: "Search by coach name or email when you need a focused check-in." },
            { title: "Use Admin for changes", body: "Manager Overview is read-only. Open Admin when an account or student-assignment record needs to be updated." }
        ],
        example: {
            title: "Example: preparing for a supervisor check-in",
            description: "A fictional manager sees that Taylor Morgan has 16 assignment records, 13 coaching records in the last 30 days, and three open follow-ups, including one overdue item.",
            facts: [
                { label: "Coach", value: "Taylor Morgan" },
                { label: "Assignments", value: "16" },
                { label: "Activity · 30d", value: "13 records" },
                { label: "Follow-ups", value: "3 open · 1 overdue" }
            ],
            outcome: "A supervisor could use the counts to ask Taylor about workload and the overdue follow-up without treating the numbers as a performance score."
        },
        tips: [
            "The page shows counts and dates, not private coaching-note content.",
            "Coach-student assignment records are workload context; they do not currently restrict roster access.",
            "These counts support a supervisor conversation and should not be used alone for performance evaluation."
        ]
    },
    admin: {
        eyebrow: "Administration",
        title: "How the Admin page works",
        intro: "The manager-only Admin page lets Access Managers and Super Admins review role access, manage authorized accounts, maintain coach-student assignment records, and inspect recent administrative changes.",
        steps: [
            { title: "Check the role guide", body: "Review what Coach, Access Manager, and Super Admin roles can do before changing an account." },
            { title: "Manage users", body: "Search existing accounts or select New User. Available roles and permission changes depend on your own role." },
            { title: "Retrieve or maintain assignments", body: "In Student Assignments, enter a coach email and select Load to retrieve that coach's records, or leave it blank to retrieve all. Enter a coach email and student I-Number to assign a student." },
            { title: "Review the audit log", body: "Use Recent Audit Log to confirm who changed access or assignment records and whether the action succeeded." }
        ],
        example: {
            title: "Example: reviewing a coach account",
            description: "A fictional Access Manager searches for coach.taylor@example.com, confirms the Coach role, and retrieves that coach's student assignment records.",
            facts: [
                { label: "Coach", value: "Taylor Morgan" },
                { label: "Email", value: "coach.taylor@example.com" },
                { label: "Role", value: "Coach" },
                { label: "Assigned student", value: "Maya Rivera - 900000001" }
            ],
            outcome: "The manager can verify the account and assignment record, then use the audit log to confirm any saved change."
        },
        tips: [
            "Access Managers cannot change roles, permissions, or privileged accounts.",
            "Only Super Admins can change role and permission settings.",
            "Use the Student Assignments question mark for a focused retrieve-and-assign example."
        ]
    },
    assignments: {
        eyebrow: "Admin - Student Assignments",
        title: "How to retrieve and manage assignments",
        intro: "This section stores which students are associated with each coach. You can retrieve existing records, create an association, or remove an active record if your role allows it.",
        steps: [
            { title: "Retrieve one coach's assignments", body: "Enter the exact coach email and select Load. To retrieve assignments for every coach, leave Coach email blank and select Load." },
            { title: "Assign a student", body: "Enter the coach email and the student's nine-digit I-Number. Notes are optional. Select Assign." },
            { title: "Confirm the result", body: "The table shows the coach, student, assignment date, status, and available action. Check Recent Audit Log after a change." },
            { title: "Remove an association", body: "Select Remove on an active row. This deactivates the association record; it does not remove the student from Canvas." }
        ],
        example: {
            title: "Example: retrieve, then assign Maya",
            description: "An authorized manager first loads records for a fictional coach, then associates a fictional student using a safe example I-Number.",
            facts: [
                { label: "Coach email", value: "coach.taylor@example.com" },
                { label: "Student", value: "Maya Rivera" },
                { label: "I-Number", value: "900000001" },
                { label: "Optional note", value: "Fall outreach cohort" }
            ],
            outcome: "Enter coach.taylor@example.com and select Load to retrieve existing rows. If Maya is not listed, add 900000001 and select Assign, then verify the new active row."
        },
        tips: [
            "These assignment records are retained for workflow use but do not currently limit which synchronized students a coach can open.",
            "Removing an assignment does not change Canvas enrollment or delete student data.",
            "During real-user impersonation, assignment changes follow the selected user's permissions and record the signed-in administrator in the audit log."
        ]
    }
};

// ═══════════ Helpers ═══════════
function showError(msg) {
    var banner = document.getElementById("errorBanner");
    document.getElementById("errorMessage").innerText = msg;
    banner.classList.remove("hidden");
}

function hideError() {
    document.getElementById("errorBanner").classList.add("hidden");
}

function hideLoading() {
    document.getElementById("loadingState").classList.add("hidden");
    document.getElementById("loadingState").classList.remove("flex");
}

function showLoading() {
    document.getElementById("loadingState").classList.remove("hidden");
    document.getElementById("loadingState").classList.add("flex");
}

function showIdentityTransition(title, detail) {
    var overlay = document.getElementById("identityTransitionOverlay");
    document.getElementById("identityTransitionTitle").innerText = title || "Updating access";
    document.getElementById("identityTransitionDetail").innerText = detail || "Loading the correct permissions and student access.";
    overlay.classList.remove("hidden");
    overlay.classList.add("flex");
    document.body.classList.add("overflow-hidden");
    try {
        sessionStorage.setItem(IDENTITY_TRANSITION_STORAGE_KEY, JSON.stringify({
            title: title || "Updating access",
            detail: detail || "Loading the correct permissions and student access."
        }));
    } catch (e) { }
    if (identityTransitionFallbackTimer) clearTimeout(identityTransitionFallbackTimer);
    identityTransitionFallbackTimer = setTimeout(function () {
        finishIdentityTransition();
        showError("The view change took too long. Your current access is still safe; try Switch view again.");
    }, 20000);
}

function restoreIdentityTransition() {
    try {
        var raw = sessionStorage.getItem(IDENTITY_TRANSITION_STORAGE_KEY);
        if (!raw) return;
        var saved = JSON.parse(raw);
        showIdentityTransition(saved.title, saved.detail);
    } catch (e) { }
}

function finishIdentityTransition() {
    var overlay = document.getElementById("identityTransitionOverlay");
    overlay.classList.add("hidden");
    overlay.classList.remove("flex");
    document.body.classList.remove("overflow-hidden");
    try {
        sessionStorage.removeItem(IDENTITY_TRANSITION_STORAGE_KEY);
    } catch (e) { }
    if (identityTransitionFallbackTimer) {
        clearTimeout(identityTransitionFallbackTimer);
        identityTransitionFallbackTimer = null;
    }
}

function resetIdentityScopedClientState() {
    dashboardRequestSequence++;
    auditRequestSequence++;
    gradeHistoryRequestSequence++;
    currentStudentId = "";
    currentCanvasData = null;
    pendingStudentDestination = null;
    pendingWatchContext = null;
    watchListRows = [];
    watchListView = "global";
    watchListLoaded = false;
    watchListLoading = false;
    personalWatchListKeys = {};
    personalWatchListStateLoaded = false;
    personalWatchListStateLoading = false;
    onlineStudentsRows = [];
    onlineStudentsLoaded = false;
    onlineStudentsLoading = false;
    managerOverviewRows = [];
    managerOverviewLoaded = false;
    managerOverviewLoading = false;
    document.getElementById("searchInput").value = "";
    document.getElementById("studentSummarySection").classList.add("hidden");
    document.getElementById("watchListRows").innerHTML = "";
    document.getElementById("onlineStudentsRows").innerHTML = "";
    document.getElementById("managerRows").innerHTML = "";
    hideLoading();
    switchTab("dashboard");
}

function updatePageHelpTopic(topic) {
    if (!PAGE_HELP_GUIDES[topic]) topic = "dashboard";
    currentPageHelpTopic = topic;
    var guide = PAGE_HELP_GUIDES[topic];
    var button = document.getElementById("pageHelpButton");
    button.setAttribute("aria-label", guide.title);
    button.setAttribute("title", guide.title);
}

function openPageHelp(topic) {
    var selectedTopic = PAGE_HELP_GUIDES[topic] ? topic : currentPageHelpTopic;
    var overlay = document.getElementById("pageHelpOverlay");
    pageHelpPreviousFocus = document.activeElement;
    renderPageHelpGuide(selectedTopic);
    overlay.classList.remove("hidden");
    overlay.classList.add("flex");
    document.body.classList.add("overflow-hidden");
    setTimeout(function () {
        document.getElementById("pageHelpDialog").focus();
    }, 0);
}

function closePageHelp() {
    var overlay = document.getElementById("pageHelpOverlay");
    if (overlay.classList.contains("hidden")) return;
    overlay.classList.add("hidden");
    overlay.classList.remove("flex");
    var transitionOverlay = document.getElementById("identityTransitionOverlay");
    if (!transitionOverlay || transitionOverlay.classList.contains("hidden")) {
        document.body.classList.remove("overflow-hidden");
    }
    if (pageHelpPreviousFocus && document.documentElement.contains(pageHelpPreviousFocus)) {
        pageHelpPreviousFocus.focus();
    }
    pageHelpPreviousFocus = null;
}

function renderPageHelpGuide(topic) {
    var guide = PAGE_HELP_GUIDES[topic] || PAGE_HELP_GUIDES.dashboard;
    document.getElementById("pageHelpEyebrow").innerText = guide.eyebrow || "Page guide";
    document.getElementById("pageHelpTitle").innerText = guide.title;
    document.getElementById("pageHelpIntro").innerText = guide.intro;

    var stepsHtml = "";
    for (var i = 0; i < guide.steps.length; i++) {
        var step = guide.steps[i];
        stepsHtml += '<li class="flex items-start gap-3 rounded-xl border border-border-light dark:border-border-dark p-3.5">' +
            '<span class="inline-flex items-center justify-center w-7 h-7 shrink-0 rounded-full bg-primary text-white text-xs font-black">' + (i + 1) + '</span>' +
            '<div><h4 class="text-sm font-black text-gray-900 dark:text-white">' + escapeHtml(step.title) + '</h4>' +
            '<p class="mt-1 text-xs leading-relaxed text-secondary dark:text-gray-300">' + escapeHtml(step.body) + '</p></div></li>';
    }
    document.getElementById("pageHelpSteps").innerHTML = stepsHtml;

    var example = guide.example || {};
    document.getElementById("pageHelpExampleTitle").innerText = example.title || "Fictional example";
    document.getElementById("pageHelpExampleDescription").innerText = example.description || "";
    var factsHtml = "";
    var facts = example.facts || [];
    for (var f = 0; f < facts.length; f++) {
        factsHtml += '<div class="rounded-lg border border-primary/15 bg-white/70 dark:bg-gray-900/30 p-3">' +
            '<dt class="text-[10px] font-black uppercase tracking-wider text-secondary">' + escapeHtml(facts[f].label) + '</dt>' +
            '<dd class="mt-1 text-sm font-bold text-gray-900 dark:text-white">' + escapeHtml(facts[f].value) + '</dd></div>';
    }
    document.getElementById("pageHelpExampleFacts").innerHTML = factsHtml;
    document.getElementById("pageHelpExampleOutcome").innerHTML =
        '<span class="font-black text-primary">How to use this: </span>' + escapeHtml(example.outcome || "");

    var tipsHtml = "";
    for (var t = 0; t < guide.tips.length; t++) {
        tipsHtml += '<li class="flex items-start gap-2"><span aria-hidden="true">•</span><span>' +
            escapeHtml(guide.tips[t]) + '</span></li>';
    }
    document.getElementById("pageHelpTips").innerHTML = tipsHtml;
}

function handlePageHelpTopicClick(event) {
    var target = event.target;
    var button = target && target.closest ? target.closest("[data-help-topic]") : null;
    if (!button) return;
    event.preventDefault();
    openPageHelp(button.getAttribute("data-help-topic"));
}

function handlePageHelpOverlayClick(event) {
    if (event.target && event.target.id === "pageHelpOverlay") closePageHelp();
}

function trapPageHelpFocus(event) {
    var dialog = document.getElementById("pageHelpDialog");
    var focusable = dialog.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
    if (!focusable.length) {
        event.preventDefault();
        dialog.focus();
        return;
    }
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
        event.preventDefault();
        last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
    }
}

function formatDateForInput(date) {
    var y = date.getFullYear();
    var m = String(date.getMonth() + 1);
    if (m.length < 2) m = "0" + m;
    var d = String(date.getDate());
    if (d.length < 2) d = "0" + d;
    return y + "-" + m + "-" + d;
}

function getCurrentWeekRange(date) {
    var base = date ? new Date(date.getTime()) : new Date();
    var daysSinceMonday = (base.getDay() + 6) % 7;
    var start = new Date(base.getTime());
    start.setDate(base.getDate() - daysSinceMonday);
    start.setHours(0, 0, 0, 0);

    var end = new Date(start.getTime());
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);

    return { start: start, end: end };
}

function formatShortDateForWeek(date) {
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function getTermWeekOptions(term) {
    var normalizedWeeks = term && Array.isArray(term.weeks) ? term.weeks : [];
    if (normalizedWeeks.length > 0) {
        var currentWeekNumber = parseInt(term.currentWeek, 10);
        var backendOptions = [];
        for (var rangeIndex = 0; rangeIndex < normalizedWeeks.length; rangeIndex++) {
            var range = normalizedWeeks[rangeIndex] || {};
            var rangeStart = range.startAt ? new Date(range.startAt) : null;
            var rangeEnd = range.endAt ? new Date(range.endAt) : null;
            if (!rangeStart || !rangeEnd || isNaN(rangeStart.getTime()) || isNaN(rangeEnd.getTime())) continue;
            var rangeWeekNumber = parseInt(range.weekNumber, 10) || (rangeIndex + 1);
            var rangeIsCurrent = rangeWeekNumber === currentWeekNumber;
            var rangeStartValue = formatDateForInput(rangeStart);
            var rangeEndValue = formatDateForInput(rangeEnd);
            backendOptions.push({
                label: "Week " + rangeWeekNumber + ": " + formatShortDateForWeek(rangeStart) + " - " + formatShortDateForWeek(rangeEnd) + (rangeIsCurrent ? " (Current)" : ""),
                value: rangeStartValue + "|" + rangeEndValue,
                startValue: rangeStartValue,
                endValue: rangeEndValue,
                isCurrent: rangeIsCurrent
            });
        }
        if (backendOptions.length > 0) return backendOptions;
    }
    var termStartRaw = term && (term.startAt || term.start_at || term.termStartAt);
    var termEndRaw = term && (term.endAt || term.end_at || term.termEndAt);
    var termStart = termStartRaw ? new Date(termStartRaw) : null;
    var termEnd = termEndRaw ? new Date(termEndRaw) : null;

    if (!termStart || isNaN(termStart.getTime())) {
        var currentWeek = getCurrentWeekRange(new Date());
        termStart = currentWeek.start;
        termEnd = currentWeek.end;
    }

    termStart = new Date(termStart.getTime());
    termStart.setHours(0, 0, 0, 0);

    if (!termEnd || isNaN(termEnd.getTime()) || termEnd < termStart) {
        termEnd = new Date(termStart.getTime());
        termEnd.setDate(termStart.getDate() + (15 * 7) - 1);
    } else {
        termEnd = new Date(termEnd.getTime());
    }
    termEnd.setHours(23, 59, 59, 999);

    var today = new Date();
    var options = [];
    var cursor = new Date(termStart.getTime());
    for (var weekNum = 1; cursor <= termEnd && weekNum <= 24; weekNum++) {
        var weekStart = new Date(cursor.getTime());
        var weekEnd = new Date(weekStart.getTime());
        weekEnd.setDate(weekStart.getDate() + 6);
        weekEnd.setHours(23, 59, 59, 999);
        if (weekEnd > termEnd) weekEnd = new Date(termEnd.getTime());

        var startValue = formatDateForInput(weekStart);
        var endValue = formatDateForInput(weekEnd);
        var label = "Week " + weekNum + ": " + formatShortDateForWeek(weekStart) + " - " + formatShortDateForWeek(weekEnd);
        var isCurrent = today >= weekStart && today <= weekEnd;
        if (isCurrent) label += " (Current)";

        options.push({
            label: label,
            value: startValue + "|" + endValue,
            startValue: startValue,
            endValue: endValue,
            isCurrent: isCurrent
        });

        cursor = new Date(weekStart.getTime());
        cursor.setDate(weekStart.getDate() + 7);
    }
    return options;
}

function populateAuditWeekSelect(data, preferCurrentWeek) {
    var select = document.getElementById("auditWeekSelect");
    if (!select) return;

    var existingFrom = document.getElementById("lastApptDate").value;
    var existingUntil = document.getElementById("untilDate").value;
    select.innerHTML = "";

    var customOption = document.createElement("option");
    customOption.value = "";
    customOption.textContent = "Custom dates";
    select.appendChild(customOption);

    var term = getDashboardReportingTerm(data);
    var options = getTermWeekOptions(term);
    for (var i = 0; i < options.length; i++) {
        var option = document.createElement("option");
        option.value = options[i].value;
        option.textContent = options[i].label;
        if (options[i].isCurrent) option.setAttribute("data-current-week", "true");
        select.appendChild(option);
    }

    var matchedExistingDates = syncAuditWeekSelectFromDates(existingFrom, existingUntil);
    if (!matchedExistingDates && preferCurrentWeek) {
        var currentWeekOption = select.querySelector('option[data-current-week="true"]');
        if (currentWeekOption) {
            select.value = currentWeekOption.value;
            applySelectedAuditWeek();
        } else if (data && data.defaultInterval && data.defaultInterval.from && data.defaultInterval.until) {
            setAuditDateInputs(data.defaultInterval.from, data.defaultInterval.until);
        }
    }
}

function setAuditDateInputs(fromDate, untilDate) {
    suppressAuditDateSync = true;
    document.getElementById("lastApptDate").value = fromDate || "";
    document.getElementById("untilDate").value = untilDate || "";
    suppressAuditDateSync = false;
    syncAuditWeekSelectFromDates();
}

function syncAuditWeekSelectFromDates(fromDate, untilDate) {
    if (suppressAuditDateSync) return false;
    var select = document.getElementById("auditWeekSelect");
    if (!select) return false;

    var fromValue = fromDate || document.getElementById("lastApptDate").value;
    var untilValue = untilDate || document.getElementById("untilDate").value;
    var targetValue = fromValue && untilValue ? fromValue + "|" + untilValue : "";
    var matched = false;

    for (var i = 0; i < select.options.length; i++) {
        if (select.options[i].value === targetValue) {
            matched = true;
            break;
        }
    }

    select.value = matched ? targetValue : "";
    return matched;
}

function applySelectedAuditWeek() {
    var select = document.getElementById("auditWeekSelect");
    if (!select || !select.value) return;

    var parts = select.value.split("|");
    setAuditDateInputs(parts[0] || "", parts[1] || "");
}

function initializeAuditIntervalControls() {
    var currentWeekRange = getCurrentWeekRange(new Date());
    setAuditDateInputs(formatDateForInput(currentWeekRange.start), formatDateForInput(currentWeekRange.end));
    populateAuditWeekSelect(null, true);

    if (typeof google === "undefined" || !google.script || !google.script.run) return;

    google.script.run
        .withSuccessHandler(function (data) {
            if (data && data.defaultInterval && data.defaultInterval.from && data.defaultInterval.until) {
                setAuditDateInputs(data.defaultInterval.from, data.defaultInterval.until);
            }
            updateDashboardTermStatus(data || {});
            populateAuditWeekSelect(data || {}, true);
        })
        .withFailureHandler(function (err) {
            console.warn("Could not load Canvas term weeks:", err && err.message ? err.message : err);
        })
        .getAuditIntervalDefaults();
}

function getDashboardReportingTerm(data) {
    return data && data.reportingTerm ? data.reportingTerm : (data && data.currentTerm ? data.currentTerm : null);
}

function updateDashboardTermStatus(data) {
    var term = getDashboardReportingTerm(data);
    var status = document.getElementById("dashboardTermStatus");
    var title = document.getElementById("courseSectionTitle");
    if (!status || !title) return;

    if (!term || !term.termName && !term.name) {
        status.innerText = "Pick a Canvas term week or set custom dates for On-Time calculations.";
        title.innerText = "Reporting Term Courses";
        return;
    }

    var termName = term.termName || term.name || "reporting term";
    var phase = term.termPhase || "";
    var selectedInterval = data && data.selectedInterval ? data.selectedInterval : (data && data.defaultInterval ? data.defaultInterval : null);
    var intervalText = selectedInterval && selectedInterval.from && selectedInterval.until
        ? " Interval: " + selectedInterval.from + " to " + selectedInterval.until + "."
        : "";

    title.innerText = phase === "post-term" ? "Post-Term Courses" : "Reporting Term Courses";
    status.innerText = "Using " + termName + (phase === "post-term" ? " after the term ended." : ".") + intervalText;
}

function formatDisplayDate(isoStr) {
    if (!isoStr) return "N/A";
    var d = new Date(isoStr);
    if (isNaN(d.getTime())) return "N/A";
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

function formatOnlineActivityDate(isoStr) {
    if (!isoStr) return "N/A";
    var d = new Date(isoStr);
    if (isNaN(d.getTime())) return "N/A";
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function getGradeParts(gradeText) {
    var gradeString = gradeText || "N/A N/A";
    var parts = gradeString.split(" ");
    return {
        percent: parts[0] || "N/A",
        letter: parts.length > 1 ? parts[1] : "N/A",
        full: gradeString
    };
}

function getAuditGradeText(item) {
    if (item && item.submissionGrade && item.submissionGrade !== "N/A") {
        return escapeHtml(item.submissionGrade);
    }
    if (item && item.hasGrade) return "Grade recorded";
    return "N/A";
}

function escapeHtml(value) {
    return String(value === null || typeof value === "undefined" ? "" : value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// ═══════════ Toggle Dropdown ═══════════
function toggleDrop(dropId) {
    var el = document.getElementById(dropId);
    var arrow = document.getElementById("arrow-" + dropId);
    if (el.classList.contains("hidden")) {
        el.classList.remove("hidden");
        if (arrow) arrow.classList.add("rotated");
    } else {
        el.classList.add("hidden");
        if (arrow) arrow.classList.remove("rotated");
    }
}

// ═══════════ Event Listeners ═══════════
document.getElementById("pageHelpButton").addEventListener("click", function () {
    openPageHelp(currentPageHelpTopic);
});
document.getElementById("pageHelpOverlay").addEventListener("click", handlePageHelpOverlayClick);
var pageHelpCloseButtons = document.querySelectorAll("[data-page-help-close]");
for (var helpCloseIndex = 0; helpCloseIndex < pageHelpCloseButtons.length; helpCloseIndex++) {
    pageHelpCloseButtons[helpCloseIndex].addEventListener("click", closePageHelp);
}
document.addEventListener("click", handlePageHelpTopicClick);
document.getElementById("searchBtn").addEventListener("click", searchStudent);
document.getElementById("clearStudentButton").addEventListener("click", clearStudentDisplay);
document.getElementById("studentWatchListButton").addEventListener("click", toggleCurrentStudentWatchListMembership);
document.getElementById("searchInput").addEventListener("keydown", function (e) {
    if (e.key === "Enter") searchStudent();
});
document.getElementById("auditButton").addEventListener("click", runAudit);
document.getElementById("recalcButton").addEventListener("click", recalcInterval);
document.getElementById("courseGridToggle").addEventListener("click", toggleCourseGrid);
document.getElementById("auditWeekSelect").addEventListener("change", applySelectedAuditWeek);
document.getElementById("lastApptDate").addEventListener("change", function () { syncAuditWeekSelectFromDates(); });
document.getElementById("untilDate").addEventListener("change", function () { syncAuditWeekSelectFromDates(); });
document.getElementById("watchRefreshButton").addEventListener("click", loadWatchList);
document.getElementById("watchSearchInput").addEventListener("input", renderFilteredWatchList);
document.getElementById("watchRiskFilter").addEventListener("change", renderFilteredWatchList);
document.getElementById("watchSortSelect").addEventListener("change", renderFilteredWatchList);
document.getElementById("watchMoreFiltersButton").addEventListener("click", function () {
    toggleWatchAdvancedFilters();
});
document.getElementById("watchClearFiltersButton").addEventListener("click", resetWatchListFilters);
document.getElementById("adminRefreshButton").addEventListener("click", loadAdminPanel);
document.getElementById("adminNewUserButton").addEventListener("click", resetAdminUserForm);
document.getElementById("adminUserSearch").addEventListener("input", renderFilteredAdminUsers);
document.getElementById("adminUserRole").addEventListener("change", applyRoleDefaultsToAdminForm);
document.getElementById("adminSaveUserButton").addEventListener("click", saveAdminUserFromForm);
document.getElementById("adminUserFormCloseButton").addEventListener("click", closeAdminUserForm);
document.getElementById("adminCancelUserButton").addEventListener("click", closeAdminUserForm);
document.getElementById("adminUserFormOverlay").addEventListener("click", handleAdminUserFormOverlayClick);
document.addEventListener("keydown", handleGlobalKeydown);
document.getElementById("assignmentLoadButton").addEventListener("click", loadCoachAssignments);
document.getElementById("assignmentSaveButton").addEventListener("click", assignStudentFromForm);
document.getElementById("adminUsersRows").addEventListener("click", handleAdminUsersTableClick);
document.getElementById("assignmentRows").addEventListener("click", handleAssignmentTableClick);
document.getElementById("watchSignalFilter").addEventListener("change", renderFilteredWatchList);
document.getElementById("watchPatternFilter").addEventListener("change", renderFilteredWatchList);
document.getElementById("watchStatusFilter").addEventListener("change", renderFilteredWatchList);
document.getElementById("watchCourseFilter").addEventListener("change", renderFilteredWatchList);
document.getElementById("watchGlobalViewButton").addEventListener("click", function () { setWatchListView("global"); });
document.getElementById("watchPersonalViewButton").addEventListener("click", function () { setWatchListView("personal"); });
document.getElementById("onlineStudentsRefreshButton").addEventListener("click", function () {
    loadOnlineStudents(true);
});
document.getElementById("onlineStudentsSearchInput").addEventListener("input", renderFilteredOnlineStudents);
document.getElementById("managerRefreshButton").addEventListener("click", function () {
    loadManagerOverview(true);
});
document.getElementById("managerSearchInput").addEventListener("input", renderFilteredManagerOverview);
document.getElementById("onlineActivityRefreshButton").addEventListener("click", function () {
    loadOnlineActivity(true);
});
document.getElementById("coachingEngagementRefreshButton").addEventListener("click", function () {
    loadCoachingEngagement(true);
});
document.getElementById("impersonationStartButton").addEventListener("click", startSelectedImpersonation);
document.getElementById("impersonationStopButton").addEventListener("click", stopCurrentImpersonation);
document.getElementById("impersonationUserSelect").addEventListener("change", updateImpersonationUserPreview);
restoreIdentityTransition();
initializeAuditIntervalControls();
loadAccessBootstrap();

// ═══════════ SEARCH ═══════════
function clearStudentDisplay() {
    dashboardRequestSequence++;
    auditRequestSequence++;
    gradeHistoryRequestSequence++;
    onlineActivityRequestSequence++;
    coachingEngagementRequestSequence++;

    currentStudentId = "";
    currentCanvasData = null;
    currentInterventionData = null;
    pendingStudentDestination = null;
    pendingWatchContext = null;
    pendingDashboardRange = null;

    resetOnlineActivityState();
    resetCoachingEngagementState();
    hideLoading();
    hideError();

    document.getElementById("searchInput").value = "";
    document.getElementById("ui-studentName").innerText = "Student Name";
    document.getElementById("ui-studentId").innerText = "---";
    document.getElementById("studentSummarySection").classList.add("hidden");
    document.getElementById("fakeStudentBanner").classList.add("hidden");
    document.getElementById("gradebookLinkContainer").classList.add("hidden");
    document.getElementById("gradebookLink").removeAttribute("href");
    document.getElementById("studentWatchListButton").classList.add("hidden");

    document.getElementById("watchContextBanner").classList.add("hidden");
    document.getElementById("watchContextBanner").innerHTML = "";
    document.getElementById("coachSummaryPanel").classList.add("hidden");
    document.getElementById("coachSummaryPanel").innerHTML = "";
    document.getElementById("courseGrid").innerHTML = "";
    document.getElementById("recoveryViewSection").classList.add("hidden");
    document.getElementById("recoveryViewRows").innerHTML = "";

    document.getElementById("interventionPanel").classList.add("hidden");
    document.getElementById("interventionRows").innerHTML = "";
    document.getElementById("interventionForm").classList.add("hidden");
    document.getElementById("interventionNotes").value = "";
    document.getElementById("interventionActions").value = "";
    document.getElementById("interventionFollowUp").value = "";
    document.getElementById("interventionOutcome").value = "";
    document.getElementById("interventionFormMessage").innerText = "";

    document.getElementById("auditSection").classList.add("hidden");
    document.getElementById("auditLoadingState").classList.add("hidden");
    document.getElementById("auditResults").innerHTML = "";
    document.getElementById("auditDateRange").innerText = "";

    document.getElementById("historyResults").innerHTML = "";
    document.getElementById("historyEmpty").classList.add("hidden");
    document.getElementById("historyLoadingState").classList.add("hidden");
    document.getElementById("historyStatusText").innerText = "View how grades changed over time. Data comes from daily sample snapshots.";
    document.getElementById("tabHistory").classList.add("hidden");

    document.getElementById("dashboardContent").classList.remove("hidden");
    document.getElementById("dashboardContent").classList.add("flex");
    switchTab("dashboard");
    document.getElementById("searchInput").focus();
}

function searchStudent(destination) {
    if (typeof destination === "string") pendingStudentDestination = destination;
    else if (!pendingStudentDestination) pendingStudentDestination = "dashboard";
    var studentId = document.getElementById("searchInput").value.trim();
    document.getElementById("demoRoster").value = studentId;
    if (!studentId) {
        dashboardRequestSequence++;
        pendingStudentDestination = null;
        showError("Please enter an I-Number.");
        return;
    }
    if (!pendingWatchContext || String(pendingWatchContext.iNumber || "") !== studentId) pendingWatchContext = null;

    hideError();
    auditRequestSequence++;
    gradeHistoryRequestSequence++;
    resetOnlineActivityState();
    resetCoachingEngagementState();
    document.getElementById("tabHistory").classList.add("hidden");
    document.getElementById("tabHistory").classList.remove("active");
    currentCanvasData = null;
    currentInterventionData = null;
    setCourseGridExpanded(true);
    document.getElementById("dashboardContent").classList.add("hidden");
    document.getElementById("auditSection").classList.add("hidden");
    document.getElementById("coachSummaryPanel").classList.add("hidden");
    document.getElementById("interventionPanel").classList.add("hidden");
    document.getElementById("recoveryViewSection").classList.add("hidden");
    switchTab("dashboard");
    showLoading();

    currentStudentId = studentId;
    var requestSequence = ++dashboardRequestSequence;
    var fromDate = document.getElementById("lastApptDate").value;
    var untilDate = document.getElementById("untilDate").value;
    pendingDashboardRange = { from: fromDate, until: untilDate || "" };

    console.log("searchStudent called with: " + studentId);

    try {
        if (typeof google === "undefined" || !google.script || !google.script.run) {
            throw new Error("google.script.run not available. Deploy this via Google Apps Script.");
        }
        console.log("Calling getDashboardData...");
        google.script.run
            .withSuccessHandler(function (data) {
                if (requestSequence !== dashboardRequestSequence || studentId !== currentStudentId) return;
                renderDashboard(data);
            })
            .withFailureHandler(function (err) {
                if (requestSequence !== dashboardRequestSequence || studentId !== currentStudentId) return;
                hideLoading();
                var msg = err && err.message ? err.message : String(err);
                pendingStudentDestination = null;
                console.error("getDashboardData failed:", msg);
                showError("Backend Error: " + msg);
            })
            .getDashboardData(studentId, fromDate || "", untilDate || "");
    } catch (e) {
        hideLoading();
        pendingStudentDestination = null;
        console.error("searchStudent error:", e);
        showError(e.message);
    }
}

// ═══════════ CURRENT SEMESTER COURSES ═══════════
function toggleCourseGrid() {
    var toggle = document.getElementById("courseGridToggle");
    setCourseGridExpanded(toggle.getAttribute("aria-expanded") !== "true");
}

function setCourseGridExpanded(isExpanded) {
    var grid = document.getElementById("courseGrid");
    var toggle = document.getElementById("courseGridToggle");
    var label = document.getElementById("courseGridToggleLabel");
    var arrow = document.getElementById("courseGridToggleArrow");

    grid.classList.toggle("hidden", !isExpanded);
    toggle.setAttribute("aria-expanded", isExpanded ? "true" : "false");
    label.innerText = isExpanded ? "Hide courses" : "Show courses";
    arrow.classList.toggle("rotated", isExpanded);
}

function getCoachSummaryPresentation(level) {
    if (level === "critical") return { badge: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200", icon: "crisis_alert" };
    if (level === "high") return { badge: "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-200", icon: "priority_high" };
    if (level === "concern") return { badge: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200", icon: "warning" };
    return { badge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200", icon: "check_circle" };
}

function getStudentPatternPresentation(key) {
    if (key === "disconnected") return { icon: "wifi_off", badge: "bg-red-100 text-red-800 ring-1 ring-red-200 dark:bg-red-900/40 dark:text-red-200 dark:ring-red-800" };
    if (key === "trying_but_stuck") return { icon: "psychology", badge: "bg-orange-100 text-orange-800 ring-1 ring-orange-200 dark:bg-orange-900/40 dark:text-orange-200 dark:ring-orange-800" };
    if (key === "procrastinating") return { icon: "schedule", badge: "bg-amber-100 text-amber-800 ring-1 ring-amber-200 dark:bg-amber-900/40 dark:text-amber-200 dark:ring-amber-800" };
    if (key === "confused_navigation") return { icon: "route", badge: "bg-purple-100 text-purple-800 ring-1 ring-purple-200 dark:bg-purple-900/40 dark:text-purple-200 dark:ring-purple-800" };
    if (key === "grade_shock") return { icon: "trending_down", badge: "bg-rose-100 text-rose-800 ring-1 ring-rose-200 dark:bg-rose-900/40 dark:text-rose-200 dark:ring-rose-800" };
    if (key === "recovering") return { icon: "trending_up", badge: "bg-teal-100 text-teal-800 ring-1 ring-teal-200 dark:bg-teal-900/40 dark:text-teal-200 dark:ring-teal-800" };
    return { icon: "check_circle", badge: "bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-200 dark:ring-emerald-800" };
}

function buildStudentPatternBadgeHtml(pattern) {
    var value = pattern || { key: "stable", label: "Stable" };
    var presentation = getStudentPatternPresentation(value.key);
    return '<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-black whitespace-nowrap ' + presentation.badge + '" title="' +
        escapeHtml(value.description || "Student coaching pattern") + '"><span class="material-symbols-outlined text-[15px]">' + presentation.icon + '</span>' +
        escapeHtml(value.label || "Stable") + '</span>';
}

function renderDashboardStudentPattern(pattern) {
    var badge = document.getElementById("coachStudentPatternBadge");
    var detail = document.getElementById("coachStudentPatternDetail");
    if (!badge || !detail || !pattern) return;
    badge.innerHTML = buildStudentPatternBadgeHtml(pattern);
    var evidence = pattern.evidence || [];
    detail.innerHTML = '<div class="flex items-start gap-3"><span class="material-symbols-outlined text-primary mt-0.5">forum</span><div>' +
        '<div class="text-xs font-black uppercase tracking-wider text-primary">Conversation approach</div>' +
        '<div class="text-sm text-gray-800 dark:text-gray-200 mt-1">' + escapeHtml(pattern.coachingApproach || "Review the current evidence with the student.") + '</div>' +
        (evidence.length > 0 ? '<div class="text-[11px] text-secondary mt-2">Evidence: ' + escapeHtml(evidence.join(" · ")) + '</div>' : '') +
        '</div></div>';
}

function refreshDashboardStudentPattern() {
    if (!isRuntimeFeatureEnabled("studentPatterns")) {
        var disabledBadge = document.getElementById("coachStudentPatternBadge");
        var disabledDetail = document.getElementById("coachStudentPatternDetail");
        if (disabledBadge) disabledBadge.innerHTML = "";
        if (disabledDetail) disabledDetail.classList.add("hidden");
        return;
    }
    if (!currentCanvasData || !currentCanvasData.coachSummary) return;
    var summary = currentCanvasData.coachSummary;
    var pattern = summary.studentPattern || null;
    var onlinePattern = currentCanvasData.onlineStudentPattern || null;
    if (onlinePattern && onlinePattern.key !== "stable" && pattern && pattern.key !== "grade_shock" && pattern.key !== "recovering") {
        pattern = onlinePattern;
    }
    var latestIntervention = currentInterventionData && currentInterventionData.latest ? currentInterventionData.latest : null;
    var trend = summary.recentTrend || {};
    if (latestIntervention && trend.available && Number(trend.delta) >= 3 && summary.recoveringPattern) {
        pattern = {
            key: summary.recoveringPattern.key,
            label: summary.recoveringPattern.label,
            description: summary.recoveringPattern.description,
            coachingApproach: summary.recoveringPattern.coachingApproach,
            evidence: ["Average grade improved " + (Math.round(Number(trend.delta) * 10) / 10) + " points", "Coaching intervention recorded"]
        };
    }
    renderDashboardStudentPattern(pattern);
}

function renderCoachSummary(summary) {
    var panel = document.getElementById("coachSummaryPanel");
    if (!summary) {
        panel.classList.add("hidden");
        panel.innerHTML = "";
        return;
    }
    var presentation = getCoachSummaryPresentation(summary.level);
    var trend = summary.recentTrend || {};
    var html = '<div class="p-5 border-b border-border-light dark:border-border-dark flex flex-wrap items-center justify-between gap-3">';
    html += '<h3 class="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2"><span class="material-symbols-outlined text-primary">clinical_notes</span>Coach Summary</h3>';
    html += '<div class="flex flex-wrap items-center gap-2"><span id="coachStudentPatternBadge"></span>';
    html += '<span class="px-3 py-1.5 rounded-full text-xs font-black uppercase ' + presentation.badge + '"><span class="material-symbols-outlined text-[15px] align-middle mr-1">' + presentation.icon + '</span>' + escapeHtml(summary.status || "Review") + '</span></div></div>';
    html += '<div class="p-5 grid grid-cols-1 md:grid-cols-3 gap-4">';
    html += '<div class="rounded-lg bg-gray-50 dark:bg-gray-800 p-4"><div class="text-[11px] font-black uppercase tracking-wider text-secondary">Main issue</div><div class="text-sm font-bold text-gray-900 dark:text-white mt-2">' + escapeHtml(summary.mainIssue || "No major issue found") + '</div></div>';
    html += '<div class="rounded-lg bg-gray-50 dark:bg-gray-800 p-4"><div class="text-[11px] font-black uppercase tracking-wider text-secondary">Recent trend</div><div class="text-sm font-bold text-gray-900 dark:text-white mt-2">' + escapeHtml(trend.label || "No recent trend available") + '</div></div>';
    html += '<div class="rounded-lg bg-primary/5 border border-primary/20 p-4"><div class="text-[11px] font-black uppercase tracking-wider text-primary">Suggested next step</div><div class="text-sm text-gray-800 dark:text-gray-200 mt-2">' + escapeHtml(summary.suggestedAction || "Review current progress and deadlines.") + '</div></div>';
    html += '</div>';
    html += '<div id="coachStudentPatternDetail" class="mx-5 mb-5 rounded-lg bg-primary/5 border border-primary/20 p-4"></div>';
    if (summary.incompleteCourseCount > 0) {
        html += '<div class="mx-5 mb-5 rounded-lg bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 p-3 text-xs text-purple-800 dark:text-purple-200"><strong>Data quality:</strong> ' +
            summary.incompleteCourseCount + ' course' + (summary.incompleteCourseCount === 1 ? '' : 's') + ' returned incomplete submission data. Missing and late totals may be underreported.</div>';
    }
    panel.innerHTML = html;
    panel.classList.remove("hidden");
    refreshDashboardStudentPattern();
}

function renderWatchContextBanner() {
    var banner = document.getElementById("watchContextBanner");
    if (!pendingWatchContext) {
        banner.classList.add("hidden");
        banner.innerHTML = "";
        return;
    }
    var reasons = pendingWatchContext.summaryReasons || [];
    var patternHtml = isRuntimeFeatureEnabled("studentPatterns") && pendingWatchContext.studentPattern
        ? '<div class="mt-2">' + buildStudentPatternBadgeHtml(pendingWatchContext.studentPattern) + '</div>'
        : '';
    banner.innerHTML = '<div class="flex items-start gap-3"><span class="material-symbols-outlined text-orange-600">monitoring</span><div>' +
        '<div class="text-sm font-bold text-orange-900 dark:text-orange-200">Opened from Watch List · Risk ' + escapeHtml(String(pendingWatchContext.riskScore || "N/A")) +
        (pendingWatchContext.trend7Day ? ' · Trend ' + (pendingWatchContext.trend7Day > 0 ? '+' : '') + escapeHtml(String(pendingWatchContext.trend7Day)) : '') + '</div>' +
        '<div class="text-xs text-orange-800 dark:text-orange-300 mt-1">' + escapeHtml(reasons.slice(0, 3).join(" · ") || "Review the current risk reasons below.") + '</div>' + patternHtml + '</div></div>';
    banner.classList.remove("hidden");
    pendingWatchContext = null;
}

function renderRecoveryView(recovery) {
    var section = document.getElementById("recoveryViewSection");
    var rows = document.getElementById("recoveryViewRows");
    rows.innerHTML = "";
    if (!recovery || !recovery.candidates || recovery.candidates.length === 0) {
        section.classList.add("hidden");
        return;
    }
    document.getElementById("recoveryViewSummary").innerText = recovery.recoverableCount +
        " available online submission" + (recovery.recoverableCount === 1 ? "" : "s") +
        " · " + (recovery.disclaimer || "Estimates are approximate.");
    for (var i = 0; i < recovery.candidates.length; i++) {
        var item = recovery.candidates[i] || {};
        var tr = document.createElement("tr");
        var availability = !item.available ? "Locked" : (item.onlineSubmittable ? "Available online" : "Not online-submittable");
        if (!item.available && item.availabilityReason) availability = item.availabilityReason;
        var impact = item.estimatedImpact === null || typeof item.estimatedImpact === "undefined" ? "N/A" : "+" + item.estimatedImpact + " pts";
        var whatIf = item.estimatedGradeAt80 === null || typeof item.estimatedGradeAt80 === "undefined" ? "" : " · course ≈ " + item.estimatedGradeAt80 + "%";
        var groupLabel = item.assignmentGroupName || (item.assignmentGroupId ? "Group " + item.assignmentGroupId : "Not provided");
        var groupWeight = item.assignmentGroupWeight === null || typeof item.assignmentGroupWeight === "undefined" ? "" : " · " + item.assignmentGroupWeight + "%";
        tr.innerHTML = '<td class="px-4 py-3"><div class="font-bold text-gray-900 dark:text-white">' + escapeHtml(item.name || "Untitled assignment") + '</div><div class="text-xs text-secondary">Due ' + escapeHtml(formatDisplayDate(item.dueAt)) + (item.hasFeedback ? ' · Feedback/comments found' : '') + '</div></td>' +
            '<td class="px-4 py-3 text-secondary">' + escapeHtml(item.courseName || "Course") + '</td>' +
            '<td class="px-4 py-3 text-secondary">' + escapeHtml(groupLabel + groupWeight) + '</td>' +
            '<td class="px-4 py-3 font-bold text-gray-900 dark:text-white">' + escapeHtml(String(item.pointsPossible || 0)) + '</td>' +
            '<td class="px-4 py-3"><span class="text-xs font-bold ' + (item.available && item.onlineSubmittable ? 'text-emerald-700 dark:text-emerald-300' : 'text-gray-500') + '">' + escapeHtml(availability) + '</span></td>' +
            '<td class="px-4 py-3"><div class="font-bold text-primary">' + escapeHtml(impact) + '</div><div class="text-[11px] text-secondary">at 80%' + escapeHtml(whatIf) + '</div></td>';
        rows.appendChild(tr);
    }
    section.classList.remove("hidden");
}

function toggleInterventionForm(forceOpen) {
    if (!isRuntimeFeatureEnabled("interventions")) return;
    if (isImpersonationReadOnly() && forceOpen !== false) {
        showError("Exit Presentation mode before adding a real intervention.");
        return;
    }
    var form = document.getElementById("interventionForm");
    var shouldOpen = typeof forceOpen === "boolean" ? forceOpen : form.classList.contains("hidden");
    form.classList.toggle("hidden", !shouldOpen);
    document.getElementById("interventionFormMessage").innerText = "";
}

function loadStudentInterventions() {
    var panel = document.getElementById("interventionPanel");
    if (!isRuntimeFeatureEnabled("interventions") || !currentStudentId || !currentCanvasData || currentCanvasData.canViewStudentTrends !== true) {
        panel.classList.add("hidden");
        currentInterventionData = null;
        return;
    }
    panel.classList.remove("hidden");
    document.getElementById("interventionSummary").innerText = "Loading coaching history...";
    var requestedStudentId = currentStudentId;
    try {
        google.script.run
            .withSuccessHandler(function (data) {
                if (requestedStudentId !== currentStudentId) return;
                renderStudentInterventions(data);
            })
            .withFailureHandler(function (err) {
                if (requestedStudentId !== currentStudentId) return;
                document.getElementById("interventionSummary").innerText = "Could not load coaching history: " + (err && err.message ? err.message : String(err));
            })
            .getStudentInterventions(currentStudentId);
    } catch (e) {
        document.getElementById("interventionSummary").innerText = e.message;
    }
}

function getInterventionStatusClass(status) {
    if (status === "Resolved") return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200";
    if (status === "Waiting") return "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200";
    if (status === "Contacted") return "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-200";
    return "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200";
}

function renderStudentInterventions(data) {
    var rows = document.getElementById("interventionRows");
    rows.innerHTML = "";
    if (!data || data.error) {
        currentInterventionData = null;
        document.getElementById("interventionSummary").innerText = data && data.error ? data.error : "Coaching history unavailable.";
        refreshDashboardStudentPattern();
        return;
    }
    currentInterventionData = data;
    var history = data.rows || [];
    var latest = data.latest || null;
    document.getElementById("interventionSummary").innerText = data.isFakeStudent
        ? history.length + " synthetic intervention examples · Read-only"
        : history.length === 0
        ? "No interventions recorded yet."
        : history.length + " intervention" + (history.length === 1 ? "" : "s") + " · Latest status: " + (latest.status || "New");
    for (var i = 0; i < history.length; i++) {
        var item = history[i] || {};
        var row = document.createElement("div");
        row.className = "p-4";
        row.innerHTML = '<div class="flex flex-wrap items-start justify-between gap-3"><div>' +
            '<div class="flex flex-wrap items-center gap-2"><span class="text-sm font-bold text-gray-900 dark:text-white">' + escapeHtml(item.type || "Note") + '</span>' +
            '<span class="px-2 py-0.5 rounded-full text-[10px] font-black uppercase ' + getInterventionStatusClass(item.status) + '">' + escapeHtml(item.status || "New") + '</span></div>' +
            '<div class="text-xs text-secondary mt-1">' + escapeHtml(formatDisplayDate(item.timestamp)) + ' · ' + escapeHtml(item.coachEmail || "Coach") + '</div></div>' +
            (item.followUpDate ? '<div class="text-xs font-bold text-primary">Follow up ' + escapeHtml(item.followUpDate) + '</div>' : '') + '</div>' +
            (item.notes ? '<p class="text-sm text-gray-800 dark:text-gray-200 mt-3">' + escapeHtml(item.notes) + '</p>' : '') +
            (item.actionItems ? '<div class="mt-2 rounded bg-primary/5 px-3 py-2 text-xs text-gray-800 dark:text-gray-200"><strong>Action:</strong> ' + escapeHtml(item.actionItems) + '</div>' : '') +
            (item.outcome ? '<div class="text-xs text-secondary mt-2"><strong>Outcome:</strong> ' + escapeHtml(item.outcome) + '</div>' : '');
        rows.appendChild(row);
    }
    refreshDashboardStudentPattern();
}

function saveIntervention() {
    if (!isRuntimeFeatureEnabled("interventions")) return;
    if (isImpersonationReadOnly()) {
        showError("Exit Presentation mode before saving a real intervention.");
        return;
    }
    if (!currentStudentId || !currentCanvasData) return;
    var requestedStudentId = currentStudentId;
    var button = document.getElementById("interventionSaveButton");
    var message = document.getElementById("interventionFormMessage");
    button.disabled = true;
    button.classList.add("opacity-60");
    message.innerText = "Saving...";
    var entry = {
        iNumber: currentStudentId,
        studentName: currentCanvasData.studentName || "",
        type: document.getElementById("interventionType").value,
        status: document.getElementById("interventionStatus").value,
        followUpDate: document.getElementById("interventionFollowUp").value,
        outcome: document.getElementById("interventionOutcome").value,
        notes: document.getElementById("interventionNotes").value,
        actionItems: document.getElementById("interventionActions").value
    };
    google.script.run
        .withSuccessHandler(function (data) {
            button.disabled = false;
            button.classList.remove("opacity-60");
            if (requestedStudentId !== currentStudentId) return;
            if (data && data.error) {
                message.innerText = data.error;
                return;
            }
            document.getElementById("interventionNotes").value = "";
            document.getElementById("interventionActions").value = "";
            document.getElementById("interventionOutcome").value = "";
            document.getElementById("interventionFollowUp").value = "";
            watchListLoaded = false;
            managerOverviewLoaded = false;
            toggleInterventionForm(false);
            renderStudentInterventions(data || { rows: [] });
        })
        .withFailureHandler(function (err) {
            button.disabled = false;
            button.classList.remove("opacity-60");
            if (requestedStudentId !== currentStudentId) return;
            message.innerText = err && err.message ? err.message : String(err);
        })
        .saveStudentIntervention(entry, getCurrentUserWriteContext());
}

// ═══════════ RENDER DASHBOARD ═══════════
function renderDashboard(data) {
    console.log("renderDashboard called", data);
    hideLoading();
    hideError();

    if (!data) {
        pendingStudentDestination = null;
        pendingWatchContext = null;
        showError("The dashboard returned no data. Please refresh the page and try again.");
        return;
    }

    if (data.error) {
        pendingStudentDestination = null;
        pendingWatchContext = null;
        showError("" + data.error);
        return;
    }

    currentCanvasData = data;
    var canViewStudentTrends = data.canViewStudentTrends === true;
    var fakeStudentBanner = document.getElementById("fakeStudentBanner");
    fakeStudentBanner.classList.toggle("hidden", data.isFakeStudent !== true);
    var interventionToggle = document.getElementById("interventionFormToggle");
    interventionToggle.classList.toggle("hidden", data.isFakeStudent === true);
    if (data.isFakeStudent === true) document.getElementById("interventionForm").classList.add("hidden");
    document.getElementById("tabHistory").classList.toggle("hidden", !canViewStudentTrends);
    document.getElementById("tabEngagement").classList.toggle("hidden", !isRuntimeFeatureEnabled("coachingEngagement"));
    if (pendingWatchContext && pendingWatchContext.studentPattern && data.coachSummary) {
        data.coachSummary.studentPattern = pendingWatchContext.studentPattern;
    }
    applyOnlineActivityAvailability(data);

    var dashboardContent = document.getElementById("dashboardContent");
    dashboardContent.classList.remove("hidden");
    dashboardContent.classList.add("flex");
    document.getElementById("studentSummarySection").classList.remove("hidden");

    // Student Header
    document.getElementById("ui-studentName").innerText = data.studentName || "Unknown Student";
    document.getElementById("ui-studentId").innerText = currentStudentId || "N/A";
    loadPersonalWatchListStateForCurrentStudent();
    renderCoachSummary(data.coachSummary);
    renderWatchContextBanner();
    if (canViewStudentTrends) loadStudentInterventions();
    else document.getElementById("interventionPanel").classList.add("hidden");
    if (isRuntimeFeatureEnabled("coachingEngagement")) loadCoachingEngagement(false);

    // Gradebook Link
    var linkContainer = document.getElementById("gradebookLinkContainer");
    linkContainer.classList.add("hidden");

    // Keep the currently selected interval unless this render came from an
    // explicit dashboard refresh interval.
    var currentWeekRange = getCurrentWeekRange(new Date());
    var existingFromDate = document.getElementById("lastApptDate").value;
    var existingUntilDate = document.getElementById("untilDate").value;
    var selectedFromDate = data.selectedInterval && data.selectedInterval.from
        ? data.selectedInterval.from
        : pendingDashboardRange && pendingDashboardRange.from
        ? pendingDashboardRange.from
        : (existingFromDate || formatDateForInput(currentWeekRange.start));
    var selectedUntilDate = data.selectedInterval && data.selectedInterval.until
        ? data.selectedInterval.until
        : pendingDashboardRange && typeof pendingDashboardRange.until !== "undefined"
        ? pendingDashboardRange.until
        : (existingUntilDate || formatDateForInput(currentWeekRange.end));
    pendingDashboardRange = null;
    setAuditDateInputs(selectedFromDate, selectedUntilDate);
    updateDashboardTermStatus(data);
    populateAuditWeekSelect(data, false);

    // Course Cards
    var grid = document.getElementById("courseGrid");
    grid.innerHTML = "";

    if (data.courses && data.courses.length > 0) {
        for (var i = 0; i < data.courses.length; i++) {
            var course = data.courses[i];

            // Skip the support coaching course
            if (data.gsCoachingCourse && course.courseId == data.gsCoachingCourse.courseId) continue;
            var hexColor = course.gradeStatus || "#f8fafc";
            var isLightColor = hexColor === "#d3ec95" || hexColor === "#f2f9b2" || hexColor === "#ffefac" || hexColor === "#fed790" || hexColor === "#b8e17b";
            var badgeTextColor = isLightColor ? "#333" : "#fff";
            var gradeDisplayColor = isLightColor ? "#5c5c5c" : hexColor;

            var hasMissing = course.missing > 0;
            var hasLate = course.late > 0;
            var hasUpcoming = course.upcoming > 0;
            var missingClass = hasMissing ? "text-[#e95f3c] font-bold" : "text-gray-900";
            var missingIconClass = hasMissing ? "text-[#e95f3c]" : "text-gray-400";
            var lateClass = hasLate ? "text-orange-600 font-bold" : "text-gray-900";
            var lateIconClass = hasLate ? "text-orange-500" : "text-gray-400";
            var upcomingClass = hasUpcoming ? "text-sky-700 font-bold" : "text-gray-900";
            var upcomingIconClass = hasUpcoming ? "text-sky-600" : "text-gray-400";

            var gradeParts = getGradeParts(course.grade);
            var percentPart = gradeParts.percent;
            var letterPart = gradeParts.letter;
            var courseHealth = course.courseHealth || {};
            // Unique IDs for dropdowns
            var missingDropId = "missing-drop-" + i;
            var lateDropId = "late-drop-" + i;
            var upcomingDropId = "upcoming-drop-" + i;
            var onTimeDropId = "ontime-drop-" + i;

            var card = document.createElement("div");
            card.className = "course-card bg-white dark:bg-surface-dark rounded-lg border border-border-light dark:border-border-dark shadow-sm flex flex-col";
            card.style.cssText = "border-left: 8px solid " + hexColor + " !important; background-color: " + hexColor + "10;";

            var cardInner = '';

            // Header
            cardInner += '<div class="p-5 border-b border-border-light flex justify-between items-start">';
            cardInner += '<h4 class="text-lg font-bold text-gray-900 dark:text-white leading-tight">' + course.name + '</h4>';
            cardInner += '<span class="inline-flex items-center px-2 py-1 rounded text-[10px] font-black uppercase tracking-wider" ';
            cardInner += 'style="background-color: ' + hexColor + '; color: ' + badgeTextColor + '; border: 1px solid rgba(0,0,0,0.1);">';
            cardInner += letterPart;
            cardInner += '</span></div>';

            // Body
            cardInner += '<div class="p-5 flex-1 flex flex-col gap-4">';
            cardInner += '<div class="flex justify-between items-end">';
            cardInner += '<span class="text-sm text-secondary">' + (course.gradeEstimated ? 'Grade from scored work' : 'Current Grade') + '</span>';
            cardInner += '<span class="text-3xl font-black" style="color: ' + gradeDisplayColor + '">' + percentPart + '</span>';
            cardInner += '</div>';

            cardInner += '<div class="rounded-lg bg-gray-50 dark:bg-gray-800 border border-border-light dark:border-border-dark p-3">';
            cardInner += '<div class="flex items-center justify-between gap-2"><span class="text-[11px] font-black uppercase tracking-wider text-secondary">Course health</span>';
            cardInner += '<span class="text-xs font-bold text-gray-900 dark:text-white">' + escapeHtml(courseHealth.status || "Monitor") + '</span></div>';
            cardInner += '<div class="text-xs text-secondary mt-2"><strong class="text-gray-700 dark:text-gray-300">Biggest blocker:</strong> ' + escapeHtml(courseHealth.biggestBlocker || "No major blocker") + '</div>';
            cardInner += '<div class="text-xs text-secondary mt-1"><strong class="text-gray-700 dark:text-gray-300">Next due:</strong> ' +
                (courseHealth.nextDue ? escapeHtml(courseHealth.nextDue.name + " · " + formatDisplayDate(courseHealth.nextDue.dueAt)) : "Nothing currently listed") + '</div>';
            cardInner += '<div class="text-xs text-secondary mt-1"><strong class="text-gray-700 dark:text-gray-300">Engagement:</strong> ' +
                (courseHealth.lastActivityDays === null || typeof courseHealth.lastActivityDays === "undefined" ? "No activity timestamp" : escapeHtml(String(courseHealth.lastActivityDays) + " day" + (courseHealth.lastActivityDays === 1 ? "" : "s") + " since last activity")) + '</div></div>';

            cardInner += '<div class="space-y-1 pt-2">';

            // --- MISSING ROW (clickable) ---
            cardInner += '<div class="cursor-pointer select-none rounded hover:bg-gray-50 dark:hover:bg-gray-800 px-2 py-1.5 -mx-2 transition-colors" onclick="toggleDrop(\'' + missingDropId + '\')">';
            cardInner += '<div class="flex justify-between text-sm">';
            cardInner += '<span class="text-gray-600 dark:text-gray-400 flex items-center gap-1">';
            cardInner += '<span class="material-symbols-outlined text-[18px] ' + missingIconClass + '">assignment_late</span>';
            cardInner += 'Missing (Semester)';
            cardInner += '<span class="material-symbols-outlined text-[14px] text-gray-400 drop-arrow" id="arrow-' + missingDropId + '">expand_more</span>';
            cardInner += '</span>';
            cardInner += '<span class="' + missingClass + '">' + course.missing + '</span>';
            cardInner += '</div></div>';

            // Missing dropdown
            cardInner += '<div id="' + missingDropId + '" class="hidden pl-7 pb-2">';
            if (course.missingList && course.missingList.length > 0) {
                for (var m = 0; m < course.missingList.length; m++) {
                    cardInner += '<div class="flex items-center gap-1.5 py-0.5 text-xs text-gray-600 dark:text-gray-400">';
                    cardInner += '<span class="material-symbols-outlined text-[14px] text-red-400">close</span>';
                    cardInner += '<span>' + course.missingList[m].name + '</span>';
                    cardInner += '</div>';
                }
            } else {
                cardInner += '<p class="text-xs text-gray-400 italic">None</p>';
            }
            cardInner += '</div>';

            // --- LATE ROW (clickable) ---
            cardInner += '<div class="cursor-pointer select-none rounded hover:bg-gray-50 dark:hover:bg-gray-800 px-2 py-1.5 -mx-2 transition-colors" onclick="toggleDrop(\'' + lateDropId + '\')">';
            cardInner += '<div class="flex justify-between text-sm">';
            cardInner += '<span class="text-gray-600 dark:text-gray-400 flex items-center gap-1">';
            cardInner += '<span class="material-symbols-outlined text-[18px] ' + lateIconClass + '">schedule</span>';
            cardInner += 'Late (Interval)';
            cardInner += '<span class="material-symbols-outlined text-[14px] text-gray-400 drop-arrow" id="arrow-' + lateDropId + '">expand_more</span>';
            cardInner += '</span>';
            cardInner += '<span class="' + lateClass + '">' + course.late + '</span>';
            cardInner += '</div></div>';

            // Late dropdown
            cardInner += '<div id="' + lateDropId + '" class="hidden pl-7 pb-2">';
            if (course.lateList && course.lateList.length > 0) {
                for (var l = 0; l < course.lateList.length; l++) {
                    cardInner += '<div class="flex items-center gap-1.5 py-0.5 text-xs text-orange-600">';
                    cardInner += '<span class="material-symbols-outlined text-[14px]">schedule</span>';
                    cardInner += '<span>' + course.lateList[l].name + '</span>';
                    cardInner += '</div>';
                }
            } else {
                cardInner += '<p class="text-xs text-gray-400 italic">None</p>';
            }
            cardInner += '</div>';

            // --- UPCOMING ROW (clickable) ---
            cardInner += '<div class="cursor-pointer select-none rounded hover:bg-gray-50 dark:hover:bg-gray-800 px-2 py-1.5 -mx-2 transition-colors" onclick="toggleDrop(\'' + upcomingDropId + '\')">';
            cardInner += '<div class="flex justify-between text-sm">';
            cardInner += '<span class="text-gray-600 dark:text-gray-400 flex items-center gap-1">';
            cardInner += '<span class="material-symbols-outlined text-[18px] ' + upcomingIconClass + '">event_upcoming</span>';
            cardInner += 'Upcoming';
            cardInner += '<span class="material-symbols-outlined text-[14px] text-gray-400 drop-arrow" id="arrow-' + upcomingDropId + '">expand_more</span>';
            cardInner += '</span>';
            cardInner += '<span class="' + upcomingClass + '">' + (course.upcoming || 0) + '</span>';
            cardInner += '</div></div>';

            // Upcoming dropdown
            cardInner += '<div id="' + upcomingDropId + '" class="hidden pl-7 pb-2">';
            if (course.upcomingList && course.upcomingList.length > 0) {
                for (var u = 0; u < course.upcomingList.length; u++) {
                    var upcomingDueStr = formatDisplayDate(course.upcomingList[u].dueAt);
                    cardInner += '<div class="flex items-center gap-1.5 py-0.5 text-xs text-sky-700 dark:text-sky-300">';
                    cardInner += '<span class="material-symbols-outlined text-[14px]">event_upcoming</span>';
                    cardInner += '<span>' + course.upcomingList[u].name + ' &middot; Due ' + upcomingDueStr + '</span>';
                    cardInner += '</div>';
                }
            } else {
                cardInner += '<p class="text-xs text-gray-400 italic">None</p>';
            }
            cardInner += '</div>';

            // --- ON-TIME ROW (clickable) ---
            cardInner += '<div class="cursor-pointer select-none rounded hover:bg-gray-50 dark:hover:bg-gray-800 px-2 py-1.5 -mx-2 transition-colors" onclick="toggleDrop(\'' + onTimeDropId + '\')">';
            cardInner += '<div class="flex justify-between text-sm">';
            cardInner += '<span class="text-gray-600 dark:text-gray-400 flex items-center gap-1">';
            cardInner += '<span class="material-symbols-outlined text-[18px] text-green-500">check_circle</span>';
            cardInner += 'On-Time (Interval)';
            cardInner += '<span class="material-symbols-outlined text-[14px] text-gray-400 drop-arrow" id="arrow-' + onTimeDropId + '">expand_more</span>';
            cardInner += '</span>';
            cardInner += '<span class="font-bold text-gray-900 dark:text-white">' + course.onTime + '</span>';
            cardInner += '</div></div>';

            // On-Time dropdown
            cardInner += '<div id="' + onTimeDropId + '" class="hidden pl-7 pb-2">';
            if (course.onTimeList && course.onTimeList.length > 0) {
                for (var o = 0; o < course.onTimeList.length; o++) {
                    cardInner += '<div class="flex items-center gap-1.5 py-0.5 text-xs text-green-600">';
                    cardInner += '<span class="material-symbols-outlined text-[14px]">task_alt</span>';
                    cardInner += '<span>' + course.onTimeList[o].name + '</span>';
                    cardInner += '</div>';
                }
            } else {
                cardInner += '<p class="text-xs text-gray-400 italic">None</p>';
            }
            cardInner += '</div>';

            cardInner += '</div></div>';

            if (course.dataIncomplete) {
                cardInner += '<div class="rounded-lg bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 p-3 text-xs text-purple-800 dark:text-purple-200">';
                cardInner += '<strong>Canvas data incomplete:</strong> missing and late counts may be underreported for this course.</div>';
            }

            card.innerHTML = cardInner;
            grid.appendChild(card);
        }
    } else {
        grid.innerHTML = '<div class="col-span-full p-10 text-center text-gray-400 italic">No reporting-term courses found for this student.</div>';
    }
    renderRecoveryView(data.recoveryView);

    // Clear previous audit
    document.getElementById("auditSection").classList.add("hidden");
    document.getElementById("auditResults").innerHTML = "";

    var destination = pendingStudentDestination || "dashboard";
    pendingStudentDestination = null;
    if (destination === "online") {
        if (data.hasOnlineCourses) switchTab("online");
        else showError("This student has no online courses.");
    } else if (destination === "engagement") {
        switchTab("engagement");
    }
}


// ═══════════ WEEKLY COACHING REVIEWS ═══════════
function resetCoachingEngagementState() {
    coachingEngagementRequestSequence++;
    coachingEngagementLoadedStudentId = "";

    var button = document.getElementById("tabEngagement");
    var tab = document.getElementById("coachingEngagementTabContent");
    button.classList.add("hidden");
    button.classList.remove("active");
    tab.classList.add("hidden");
    tab.classList.remove("flex");
    document.getElementById("coachingEngagementResults").classList.add("hidden");
    document.getElementById("coachingEngagementResults").innerHTML = "";
    document.getElementById("coachingEngagementEmpty").classList.add("hidden");
    document.getElementById("coachingEngagementEmpty").innerHTML = "";
    document.getElementById("coachingEngagementError").classList.add("hidden");
    document.getElementById("coachingEngagementError").innerText = "";
    document.getElementById("coachingEngagementSummary").innerText =
        "Current rubric ratings and notes from previous weekly coaching reviews.";
    document.getElementById("weeklyReviewsDashboardPanel").classList.add("hidden");
    document.getElementById("weeklyReviewsDashboardResults").classList.add("hidden");
    document.getElementById("weeklyReviewsDashboardResults").innerHTML = "";
    document.getElementById("weeklyReviewsDashboardError").classList.add("hidden");
    document.getElementById("weeklyReviewsDashboardError").innerText = "";
    document.getElementById("weeklyReviewsDashboardSummary").innerText =
        "Loading the current rubric and prior coaching notes...";
    setCoachingEngagementLoading(false);
}

function setCoachingEngagementLoading(isLoading) {
    var loading = document.getElementById("coachingEngagementLoadingState");
    var dashboardLoading = document.getElementById("weeklyReviewsDashboardLoading");
    var refresh = document.getElementById("coachingEngagementRefreshButton");
    refresh.disabled = !!isLoading;
    refresh.classList.toggle("opacity-60", !!isLoading);
    refresh.classList.toggle("cursor-not-allowed", !!isLoading);
    if (isLoading) {
        loading.classList.remove("hidden");
        loading.classList.add("flex");
        dashboardLoading.classList.remove("hidden");
        dashboardLoading.classList.add("flex");
    } else {
        loading.classList.add("hidden");
        loading.classList.remove("flex");
        dashboardLoading.classList.add("hidden");
        dashboardLoading.classList.remove("flex");
    }
}

function loadCoachingEngagement(forceRefresh) {
    if (!isRuntimeFeatureEnabled("coachingEngagement")) {
        resetCoachingEngagementState();
        return;
    }
    if (!currentStudentId || !currentCanvasData) return;
    if (!forceRefresh && coachingEngagementLoadedStudentId === currentStudentId) return;

    var requestedStudentId = currentStudentId;
    var requestSequence = ++coachingEngagementRequestSequence;
    document.getElementById("weeklyReviewsDashboardPanel").classList.remove("hidden");
    setCoachingEngagementLoading(true);
    document.getElementById("coachingEngagementResults").classList.add("hidden");
    document.getElementById("coachingEngagementResults").innerHTML = "";
    document.getElementById("coachingEngagementEmpty").classList.add("hidden");
    document.getElementById("coachingEngagementError").classList.add("hidden");
    document.getElementById("weeklyReviewsDashboardResults").classList.add("hidden");
    document.getElementById("weeklyReviewsDashboardResults").innerHTML = "";
    document.getElementById("weeklyReviewsDashboardError").classList.add("hidden");

    try {
        if (typeof google === "undefined" || !google.script || !google.script.run) {
            throw new Error("google.script.run not available. Deploy this via Google Apps Script.");
        }

        google.script.run
            .withSuccessHandler(function (data) {
                if (requestSequence !== coachingEngagementRequestSequence || requestedStudentId !== currentStudentId) return;
                renderCoachingEngagement(data || {}, requestedStudentId);
            })
            .withFailureHandler(function (err) {
                if (requestSequence !== coachingEngagementRequestSequence || requestedStudentId !== currentStudentId) return;
                setCoachingEngagementLoading(false);
                showCoachingEngagementError(err && err.message ? err.message : String(err));
            })
            .getCoachingEngagementData(requestedStudentId, !!forceRefresh);
    } catch (e) {
        if (requestSequence !== coachingEngagementRequestSequence || requestedStudentId !== currentStudentId) return;
        setCoachingEngagementLoading(false);
        showCoachingEngagementError(e.message);
    }
}

function showCoachingEngagementError(message) {
    var error = document.getElementById("coachingEngagementError");
    error.innerText = "Could not load weekly coaching reviews: " + message;
    error.classList.remove("hidden");
    var dashboardError = document.getElementById("weeklyReviewsDashboardError");
    dashboardError.innerText = "Could not load weekly coaching reviews: " + message;
    dashboardError.classList.remove("hidden");
    document.getElementById("weeklyReviewsDashboardSummary").innerText =
        "Weekly review data is temporarily unavailable.";
}

function getCoachingEngagementStatusClass(statusKey) {
    if (statusKey === "graded") return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200";
    if (statusKey === "submitted") return "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-200";
    if (statusKey === "missing") return "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200";
    if (statusKey === "excused") return "bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-200";
    return "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200";
}

function renderCoachingEngagement(data, requestedStudentId) {
    setCoachingEngagementLoading(false);
    if (data.error) {
        showCoachingEngagementError(data.error);
        return;
    }

    coachingEngagementLoadedStudentId = requestedStudentId;
    var reviews = Array.isArray(data.reviews) ? data.reviews : [];
    var currentReview = null;
    var priorReviews = [];
    for (var i = 0; i < reviews.length; i++) {
        if (reviews[i].isCurrent && !currentReview) currentReview = reviews[i];
        else if (reviews[i].isPast && reviews[i].hasRecordedWork) priorReviews.push(reviews[i]);
    }
    if (!currentReview && reviews.length > 0) currentReview = reviews[0];

    var summaryText = data.enrolled === false ? "Weekly Coaching Reviews" :
        (data.isFakeStudent ? "FAKE TEST DATA · " : "") +
        (currentReview ? currentReview.assignmentName : "Weekly Coaching Reviews") + " · " +
        priorReviews.length + (priorReviews.length === 1 ? " prior review with saved work" : " prior reviews with saved work");
    document.getElementById("coachingEngagementSummary").innerText = summaryText;
    document.getElementById("weeklyReviewsDashboardSummary").innerText = summaryText;

    var empty = document.getElementById("coachingEngagementEmpty");
    var results = document.getElementById("coachingEngagementResults");
    var dashboardResults = document.getElementById("weeklyReviewsDashboardResults");
    if (!reviews.length || !currentReview) {
        var emptyMessage = data.enrolled === false ? "No weekly coaching reviews for this student." :
            "No weekly coaching-review assignments were found for this course.";
        empty.innerText = emptyMessage;
        empty.classList.remove("hidden");
        dashboardResults.innerHTML = '<div class="p-6 text-center text-gray-500 italic">' + escapeHtml(emptyMessage) + '</div>';
        dashboardResults.classList.remove("hidden");
        return;
    }

    var html = buildWeeklyCoachingReviewsHtml(data, currentReview, priorReviews);
    results.innerHTML = html;
    results.classList.remove("hidden");
    dashboardResults.innerHTML = html;
    dashboardResults.classList.remove("hidden");
}

function buildWeeklyCoachingReviewsHtml(data, currentReview, priorReviews) {
    var html = '<div class="space-y-5">';
    html += '<div class="rounded-lg border border-primary/30 bg-primary/5 p-4">' +
        '<div class="flex flex-wrap items-center justify-between gap-3">' +
        '<div><div class="text-[11px] font-black uppercase tracking-wider text-primary">Current weekly review</div>' +
        '<div class="text-sm text-gray-700 dark:text-gray-200 mt-1">Review the rubric and expand a previous week to see sample feedback.</div></div>' +
        '<div class="text-xs font-bold text-secondary">' + escapeHtml(data.completedReviewCount || 0) + ' of ' +
        escapeHtml(data.reviewCount || 0) + ' reviews contain saved work</div></div></div>';
    html += buildWeeklyCoachingReviewCard(currentReview, true, data.isFakeStudent === true);

    html += '<section class="rounded-lg border border-border-light dark:border-border-dark overflow-hidden">' +
        '<div class="p-4 bg-gray-50 dark:bg-gray-800 border-b border-border-light dark:border-border-dark">' +
        '<h4 class="font-bold text-gray-900 dark:text-white flex items-center gap-2"><span class="material-symbols-outlined text-primary text-[20px]">history</span>Previous weekly reviews</h4>' +
        '<p class="text-xs text-secondary mt-1">Expand a week to see its saved rubric ratings, criterion notes, and coach comments.</p></div>';
    if (!priorReviews.length) {
        html += '<div class="p-6 text-center text-sm text-gray-500 italic">No earlier weekly review has saved work yet.</div>';
    } else {
        html += '<div class="divide-y divide-border-light dark:divide-border-dark">';
        for (var i = 0; i < priorReviews.length; i++) {
            html += buildWeeklyCoachingReviewCard(priorReviews[i], false, data.isFakeStudent === true);
        }
        html += '</div>';
    }
    html += '</section>';
    if (Number(data.futureReviewCount) > 0) {
        html += '<p class="text-xs text-secondary text-center">' + escapeHtml(data.futureReviewCount) +
            (Number(data.futureReviewCount) === 1 ? ' future weekly review is' : ' future weekly reviews are') +
            ' hidden until their week arrives.</p>';
    }
    html += '</div>';
    return html;
}

function buildWeeklyCoachingReviewCard(review, openByDefault, isFakeStudent) {
    var status = review.status || { key: "not_started", label: "Not started" };
    var grade = review.grade || { display: "Not reviewed" };
    var lastUpdated = review.latestCommentAt || review.gradedAt || review.submittedAt || null;
    var summaryLabel = review.isCurrent ? "Current" : "Week " + escapeHtml(review.weekNumber || "");
    var detailClass = "group bg-white dark:bg-surface-dark" +
        (openByDefault ? " rounded-lg border border-border-light dark:border-border-dark overflow-hidden" : "");
    var html = '<details class="' + detailClass + '"' + (openByDefault ? ' open' : '') + '>';
    html += '<summary class="cursor-pointer list-none p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-gray-50 dark:hover:bg-gray-800/60">' +
        '<div class="min-w-0"><div class="flex flex-wrap items-center gap-2">' +
        '<span class="inline-flex px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ' +
        (review.isCurrent ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200') + '">' + summaryLabel + '</span>' +
        '<span class="inline-flex px-2.5 py-1 rounded-full text-xs font-bold ' + getCoachingEngagementStatusClass(status.key) + '">' + escapeHtml(status.label || "Available") + '</span>' +
        '</div><h4 class="mt-2 font-bold text-gray-900 dark:text-white">' + escapeHtml(review.assignmentName || "Weekly Coaching Review") + '</h4>' +
        '<p class="text-xs text-secondary mt-1">Due ' + escapeHtml(formatDisplayDate(review.dueAt)) +
        (lastUpdated ? ' · Last saved ' + escapeHtml(formatDisplayDate(lastUpdated)) : '') + '</p></div>' +
        '<div class="flex items-center gap-3 shrink-0"><div class="text-right"><div class="text-[10px] uppercase tracking-wider text-secondary font-bold">Review score</div>' +
        '<div class="text-lg font-black text-gray-900 dark:text-white">' + escapeHtml(grade.display || "Not reviewed") + '</div></div>' +
        '<span class="material-symbols-outlined text-secondary transition-transform group-open:rotate-180">expand_more</span></div></summary>';
    html += '<div class="border-t border-border-light dark:border-border-dark p-4 sm:p-5 space-y-5">';

    if (!isFakeStudent && (review.assignmentUrl || review.speedGraderUrl)) {
        html += '<div class="flex flex-wrap gap-2">';
        if (review.assignmentUrl) {
            html += '<a href="' + escapeHtml(review.assignmentUrl) + '" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 px-3 py-2 text-sm font-bold text-primary hover:bg-primary/10 rounded-lg"><span class="material-symbols-outlined text-[18px]">open_in_new</span>Open assignment</a>';
        }
        if (review.speedGraderUrl) {
            html += '<a href="' + escapeHtml(review.speedGraderUrl) + '" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 px-3 py-2 text-sm font-bold bg-primary text-white rounded-lg hover:bg-primary-dark"><span class="material-symbols-outlined text-[18px]">rate_review</span>Open in SpeedGrader</a>';
        }
        html += '</div>';
    } else if (isFakeStudent) {
        html += '<div class="text-xs font-bold text-fuchsia-700 dark:text-fuchsia-300 flex items-center gap-1"><span class="material-symbols-outlined text-[17px]">science</span>Read-only fake review</div>';
    }

    html += buildWeeklyCoachingRubricHtml(review.rubric || []);
    html += buildWeeklyCoachingCommentsHtml(review.comments || [], review.studentReplyCount || 0);
    html += '</div></details>';
    return html;
}

function buildWeeklyCoachingRubricHtml(criteria) {
    var source = Array.isArray(criteria) ? criteria : [];
    var html = '<section><div class="flex flex-wrap items-center justify-between gap-2 mb-3">' +
        '<h5 class="font-bold text-gray-900 dark:text-white flex items-center gap-2"><span class="material-symbols-outlined text-primary text-[20px]">rubric</span>Rubric</h5>' +
        '<span class="text-xs text-secondary">' + source.length + (source.length === 1 ? ' criterion' : ' criteria') + '</span></div>';
    if (!source.length) {
        return html + '<div class="rounded-lg border border-dashed border-border-light dark:border-border-dark p-5 text-sm text-gray-500 italic">This assignment does not expose a Canvas rubric.</div></section>';
    }

    html += '<div class="space-y-3">';
    for (var i = 0; i < source.length; i++) {
        var criterion = source[i] || {};
        var scoreText = criterion.pointsAwarded !== null && typeof criterion.pointsAwarded !== "undefined"
            ? criterion.pointsAwarded + (criterion.pointsPossible !== null && typeof criterion.pointsPossible !== "undefined" ? " / " + criterion.pointsPossible : "")
            : (criterion.pointsPossible !== null && typeof criterion.pointsPossible !== "undefined" ? "Up to " + criterion.pointsPossible + " points" : "Not rated yet");
        html += '<article class="rounded-lg border border-border-light dark:border-border-dark p-4">' +
            '<div class="flex flex-col sm:flex-row sm:items-start justify-between gap-2"><div class="min-w-0">' +
            '<h6 class="font-bold text-gray-900 dark:text-white">' + escapeHtml(criterion.description || "Rubric criterion") + '</h6>' +
            (criterion.longDescription ? '<p class="text-xs leading-5 text-secondary mt-1 whitespace-pre-line">' + escapeHtml(criterion.longDescription) + '</p>' : '') +
            '</div><div class="text-sm font-black ' + (criterion.assessed ? 'text-primary' : 'text-secondary') + ' shrink-0">' + escapeHtml(scoreText) + '</div></div>';

        var ratings = Array.isArray(criterion.ratings) ? criterion.ratings : [];
        if (ratings.length) {
            html += '<div class="flex flex-wrap gap-2 mt-3">';
            for (var r = 0; r < ratings.length; r++) {
                var rating = ratings[r] || {};
                html += '<span class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border text-xs ' +
                    (rating.selected
                        ? 'border-primary bg-primary/10 text-primary font-bold'
                        : 'border-border-light dark:border-border-dark text-secondary') + '">' +
                    (rating.selected ? '<span class="material-symbols-outlined text-[15px]">check_circle</span>' : '') +
                    escapeHtml(rating.description || "Rating") +
                    (rating.points !== null && typeof rating.points !== "undefined" ? ' · ' + escapeHtml(rating.points) : '') + '</span>';
            }
            html += '</div>';
        }
        if (criterion.comment) {
            html += '<div class="mt-3 rounded-md bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 p-3">' +
                '<div class="text-[10px] font-black uppercase tracking-wider text-amber-800 dark:text-amber-200">Saved rubric note</div>' +
                '<div class="text-sm leading-6 text-gray-800 dark:text-gray-100 mt-1 whitespace-pre-line">' + escapeHtml(criterion.comment) + '</div></div>';
        }
        html += '</article>';
    }
    html += '</div></section>';
    return html;
}

function buildWeeklyCoachingCommentsHtml(comments, studentReplyCount) {
    var source = Array.isArray(comments) ? comments : [];
    var html = '<section><div class="flex flex-wrap items-center justify-between gap-2 mb-3"><h5 class="font-bold text-gray-900 dark:text-white flex items-center gap-2"><span class="material-symbols-outlined text-primary text-[20px]">comment</span>Coach comments</h5>' +
        '<span class="text-xs text-secondary">' + source.length + (source.length === 1 ? ' comment' : ' comments') + '</span></div>';
    if (!source.length) {
        html += '<div class="rounded-lg bg-gray-50 dark:bg-gray-800 p-4 text-sm text-gray-500 italic">No separate coach comments were saved for this week. Rubric notes, if any, appear above.</div>';
    } else {
        html += '<div class="rounded-lg border border-border-light dark:border-border-dark divide-y divide-border-light dark:divide-border-dark">';
        for (var i = 0; i < source.length; i++) {
            var comment = source[i] || {};
            var body = comment.comment
                ? escapeHtml(comment.comment).replace(/\r?\n/g, "<br>")
                : "Media comment available in Canvas.";
            html += '<article class="p-4"><div class="flex flex-wrap items-center justify-between gap-2">' +
                '<div class="font-bold text-gray-900 dark:text-white">' + escapeHtml(comment.authorName || "Coach") + '</div>' +
                '<time class="text-xs text-secondary">' + escapeHtml(formatDisplayDate(comment.createdAt)) + '</time></div>' +
                '<div class="mt-2 text-sm leading-6 text-gray-700 dark:text-gray-200">' + body + '</div></article>';
        }
        html += '</div>';
    }
    if (Number(studentReplyCount) > 0) {
        html += '<p class="text-xs text-secondary mt-2">' + escapeHtml(studentReplyCount) +
            (Number(studentReplyCount) === 1 ? ' student reply is' : ' student replies are') + ' not shown in this coach-note view.</p>';
    }
    html += '</section>';
    return html;
}

// ═══════════ ONLINE ACTIVITY ═══════════
function resetOnlineActivityState() {
    onlineActivityRequestSequence++;
    onlineActivityLoadedStudentId = "";

    var button = document.getElementById("tabOnline");
    var tab = document.getElementById("onlineActivityTabContent");
    button.classList.add("hidden");
    button.classList.remove("active");
    tab.classList.add("hidden");
    tab.classList.remove("flex");
    document.getElementById("onlineActivityResults").innerHTML = "";
    document.getElementById("onlineActivityEmpty").classList.add("hidden");
    document.getElementById("onlineActivityError").classList.add("hidden");
    document.getElementById("onlineActivityError").innerText = "";
    document.getElementById("onlineEngagementRisk").classList.add("hidden");
    document.getElementById("onlineEngagementRisk").innerHTML = "";
    document.getElementById("onlineActivityTimeline").classList.add("hidden");
    document.getElementById("onlineActivityTimelineRows").innerHTML = "";
    document.getElementById("onlineActivityCourses").classList.add("hidden");
    onlineActivityTimelineRows = [];
    onlineActivityTimelineExpanded = false;
    expandedOnlineCourseIds = {};
    setOnlineActivityLoading(false);
}

function applyOnlineActivityAvailability(data) {
    var count = data && data.hasOnlineCourses ? parseInt(data.onlineCourseCount, 10) || 0 : 0;
    var canView = !!(data && data.canViewStudentTrends === true);
    var classificationIncomplete = !!(data && data.onlineCourseClassificationComplete === false);
    var button = document.getElementById("tabOnline");
    if (isRuntimeFeatureEnabled("onlineActivity") && canView && (count > 0 || classificationIncomplete)) {
        button.classList.remove("hidden");
        document.getElementById("onlineActivitySummary").innerText = count > 0
            ? count + (count === 1 ? " online course" : " online courses") + " found for this student."
            : "Canvas could not confirm this student's Online course status. Open the tab for details.";
    } else {
        button.classList.add("hidden");
        button.classList.remove("active");
    }
}

function setOnlineActivityLoading(isLoading) {
    var loading = document.getElementById("onlineActivityLoadingState");
    var refresh = document.getElementById("onlineActivityRefreshButton");
    refresh.disabled = !!isLoading;
    refresh.classList.toggle("opacity-60", !!isLoading);
    refresh.classList.toggle("cursor-not-allowed", !!isLoading);
    if (isLoading) {
        loading.classList.remove("hidden");
        loading.classList.add("flex");
    } else {
        loading.classList.add("hidden");
        loading.classList.remove("flex");
    }
}

function loadOnlineActivity(forceRefresh) {
    if (!isRuntimeFeatureEnabled("onlineActivity")) return;
    if (!currentStudentId || !currentCanvasData || !currentCanvasData.hasOnlineCourses) return;
    if (!forceRefresh && onlineActivityLoadedStudentId === currentStudentId) return;

    var requestedStudentId = currentStudentId;
    var requestSequence = ++onlineActivityRequestSequence;
    setOnlineActivityLoading(true);
    document.getElementById("onlineActivityEmpty").classList.add("hidden");
    document.getElementById("onlineActivityError").classList.add("hidden");
    document.getElementById("onlineActivityError").innerText = "";
    document.getElementById("onlineActivityResults").innerHTML = "";
    document.getElementById("onlineEngagementRisk").classList.add("hidden");
    document.getElementById("onlineEngagementRisk").innerHTML = "";
    document.getElementById("onlineActivityTimeline").classList.add("hidden");
    document.getElementById("onlineActivityTimelineRows").innerHTML = "";
    document.getElementById("onlineActivityCourses").classList.add("hidden");

    try {
        if (typeof google === "undefined" || !google.script || !google.script.run) {
            throw new Error("google.script.run not available. Deploy this via Google Apps Script.");
        }

        google.script.run
            .withSuccessHandler(function (data) {
                if (requestSequence !== onlineActivityRequestSequence || requestedStudentId !== currentStudentId) return;
                renderOnlineActivity(data || {}, requestedStudentId);
            })
            .withFailureHandler(function (err) {
                if (requestSequence !== onlineActivityRequestSequence || requestedStudentId !== currentStudentId) return;
                setOnlineActivityLoading(false);
                showOnlineActivityError("Could not load online activity: " +
                    (err && err.message ? err.message : String(err)));
            })
            .getOnlineActivityData(requestedStudentId, !!forceRefresh);
    } catch (e) {
        if (requestSequence !== onlineActivityRequestSequence || requestedStudentId !== currentStudentId) return;
        setOnlineActivityLoading(false);
        showOnlineActivityError(e.message);
    }
}

function showOnlineActivityError(message) {
    var error = document.getElementById("onlineActivityError");
    error.innerText = message;
    error.classList.remove("hidden");
}

function renderOnlineActivity(data, requestedStudentId) {
    setOnlineActivityLoading(false);
    if (data.error) {
        showOnlineActivityError(data.error);
        return;
    }

    onlineActivityLoadedStudentId = requestedStudentId;
    if (currentCanvasData && data.studentPattern) {
        currentCanvasData.onlineStudentPattern = data.studentPattern;
        refreshDashboardStudentPattern();
    }
    var courses = data.courses || [];
    var count = parseInt(data.onlineCourseCount, 10);
    if (isNaN(count)) count = courses.length;
    document.getElementById("onlineActivitySummary").innerText = data.isFakeStudent
        ? count + " fake online course · Synthetic engagement and assignment activity."
        : count > 0
        ? count + (count === 1 ? " online course" : " online courses") + " · Canvas engagement and assignment activity."
        : "Canvas could not confirm an Online course. Review the coverage warning below.";

    var coverage = data.dataCoverage || {};
    if (coverage.complete === false || data.hasPartialErrors) {
        var warnings = coverage.warnings || [];
        showOnlineActivityError("Some Canvas activity details were unavailable. The summary uses the evidence currently available." +
            (warnings.length ? " " + warnings.join(" ") : ""));
    } else {
        document.getElementById("onlineActivityError").classList.add("hidden");
    }

    var results = document.getElementById("onlineActivityResults");
    results.innerHTML = "";
    if (courses.length === 0) {
        var empty = document.getElementById("onlineActivityEmpty");
        empty.innerText = data.onlineCourseClassificationComplete === false
            ? "No confirmed Online courses are available because Canvas course classification was incomplete."
            : "No online courses were found for this student.";
        empty.classList.remove("hidden");
        renderOnlineEngagementRisk({}, coverage, data.engagementRisk || {});
        renderOnlineActivityTimeline({ groups: [] });
        return;
    }

    document.getElementById("onlineActivityEmpty").classList.add("hidden");
    renderOnlineEngagementRisk(data.snapshot || {}, coverage, data.engagementRisk || {});
    renderOnlineActivityTimeline(data.timeline || { groups: [] });
    document.getElementById("onlineActivityCourses").classList.remove("hidden");
    for (var i = 0; i < courses.length; i++) {
        results.appendChild(buildOnlineActivityCard(courses[i]));
    }
}

function getOnlineEngagementRiskPresentation(level) {
    if (level === "critical") return { label: "Critical", bar: "bg-red-600", badge: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200" };
    if (level === "high") return { label: "High", bar: "bg-orange-500", badge: "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-200" };
    if (level === "concern") return { label: "Concern", bar: "bg-amber-500", badge: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200" };
    if (level === "monitor") return { label: "Monitor", bar: "bg-sky-500", badge: "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-200" };
    return { label: "Low", bar: "bg-emerald-500", badge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200" };
}

function buildOnlineSnapshotCard(snapshot, dataCoverage, risk) {
    var presentation = getOnlineEngagementRiskPresentation(snapshot.severity);
    var components = snapshot.riskComponents || risk.components || {};
    var componentRows = [
        ["Academic", components.academic],
        ["Inactivity", components.inactivity],
        ["Engagement", components.engagement],
        ["Friction", components.friction],
        ["Procrastination", components.procrastination],
        ["Multi-course", components.breadth]
    ];
    var signals = snapshot.primarySignals || [];
    var warnings = dataCoverage.warnings || [];
    var html = '';
    html += '<section class="bg-white dark:bg-surface-dark rounded-lg border border-border-light dark:border-border-dark shadow-sm overflow-hidden">';
    html += '<div class="p-5 sm:p-6">';
    html += '<div class="flex flex-wrap items-center gap-2"><span class="px-2.5 py-1 rounded-full text-xs font-black uppercase ' + presentation.badge + '">' +
        escapeHtml(snapshot.severityLabel || presentation.label) + '</span>';
    if (snapshot.pattern) html += buildStudentPatternBadgeHtml(snapshot.pattern);
    html += '</div>';
    html += '<h4 class="text-xl sm:text-2xl font-black text-gray-900 dark:text-white mt-3">' +
        escapeHtml(snapshot.headline || "Review the available online activity evidence.") + '</h4>';
    html += '<div class="mt-4 rounded-lg bg-primary/5 border border-primary/20 p-4 flex items-start gap-3">';
    html += '<span class="material-symbols-outlined text-primary" aria-hidden="true">tips_and_updates</span><div>';
    html += '<div class="text-xs font-black uppercase tracking-wider text-primary">Recommended coaching action</div>';
    html += '<p class="text-sm text-gray-800 dark:text-gray-200 mt-1">' + escapeHtml(snapshot.suggestedAction || "Review current progress and upcoming deadlines.") + '</p></div></div>';
    html += '<div class="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-5">';
    html += buildOnlineStatusMetric("Last meaningful activity", formatOnlineActivityDate(snapshot.lastMeaningfulActivityAt), "text-gray-900 dark:text-white", "Latest available meaningful Canvas action, including submissions.");
    html += buildOnlineStatusMetric("Active days · 7d", snapshot.activeDays7 === null ? "N/A" : snapshot.activeDays7 + " / 7", "text-primary", "Days with a meaningful view, participation, submission, quiz, discussion, or module completion.");
    html += buildOnlineStatusMetric("Submitted recently", snapshot.recentSubmissionCount, "text-emerald-700 dark:text-emerald-300", "Assignment submissions in the last seven days.");
    html += buildOnlineStatusMetric("Missing", snapshot.missingCount, "text-red-700 dark:text-red-300", "Current missing assignments across online courses.");
    html += '</div>';
    if (snapshot.dailyActivity14 && snapshot.dailyActivity14.length) {
        html += '<div class="mt-5"><div class="flex items-center justify-between text-[11px] text-secondary mb-1"><span>14 days ago</span><span>Today</span></div>';
        html += buildOnlineActivityStrip(snapshot.dailyActivity14) + '</div>';
    }
    if (signals.length) {
        html += '<div class="mt-5"><div class="text-xs font-black uppercase tracking-wider text-secondary">Top signals</div><ul class="mt-2 space-y-1 text-sm text-gray-800 dark:text-gray-200">';
        for (var s = 0; s < signals.length; s++) {
            html += '<li class="flex gap-2"><span aria-hidden="true">•</span><span>' + escapeHtml(signals[s].label || "Engagement signal") +
                (signals[s].courseName ? ' <span class="text-secondary">· ' + escapeHtml(signals[s].courseName) + '</span>' : '') + '</span></li>';
        }
        html += '</ul></div>';
    }
    if (dataCoverage.complete === false) {
        html += '<div class="mt-5 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 p-3 text-xs text-amber-800 dark:text-amber-200">';
        html += '<strong>Partial Canvas data.</strong> Unavailable metrics are shown as N/A, not zero.';
        if (warnings.length) html += ' ' + escapeHtml(warnings.join(" "));
        html += '</div>';
    }
    html += '<details class="mt-5"><summary class="cursor-pointer text-xs font-bold text-primary">View score details</summary>';
    html += '<div class="mt-3 rounded-lg border border-border-light dark:border-border-dark p-4">';
    html += '<div class="flex flex-wrap items-center justify-between gap-2"><span class="font-bold text-gray-900 dark:text-white">Risk score: ' +
        escapeHtml(snapshot.riskScore === null || typeof snapshot.riskScore === "undefined" ? "N/A" : snapshot.riskScore + " of 100") + '</span>';
    html += '<span class="text-xs text-secondary">Confidence: ' + escapeHtml(snapshot.riskConfidence || risk.confidence || "standard") + '</span></div>';
    html += '<div class="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-3">';
    for (var c = 0; c < componentRows.length; c++) {
        html += '<div class="rounded bg-gray-50 dark:bg-gray-800 px-3 py-2 text-xs"><span class="text-secondary">' + componentRows[c][0] + '</span>';
        html += '<span class="float-right font-black text-gray-900 dark:text-white">+' + (parseInt(componentRows[c][1], 10) || 0) + '</span></div>';
    }
    html += '</div></div></details></div></section>';
    return html;
}

function renderOnlineEngagementRisk(snapshot, dataCoverage, risk) {
    var container = document.getElementById("onlineEngagementRisk");
    if (!snapshot || snapshot.riskScore === null || typeof snapshot.riskScore === "undefined") {
        container.classList.add("hidden");
        container.innerHTML = "";
        return;
    }
    container.innerHTML = buildOnlineSnapshotCard(snapshot, dataCoverage || {}, risk || {});
    container.classList.remove("hidden");
}

function getOnlineTimelineIcon(group) {
    if (group && group.submissionCount > 0) return "upload_file";
    if (group && group.participationCount > 0) return "forum";
    if (group && group.missingCount > 0) return "assignment_late";
    return "visibility";
}

function renderOnlineActivityTimeline(timeline) {
    timeline = timeline || {};
    onlineActivityTimelineRows = Array.isArray(timeline) ? timeline : (timeline.groups || []);
    onlineActivityTimelineExpanded = false;
    var section = document.getElementById("onlineActivityTimeline");
    var summary = document.getElementById("onlineActivityTimelineSummary");
    var toggle = document.getElementById("onlineActivityTimelineToggle");
    if (onlineActivityTimelineRows.length === 0) {
        document.getElementById("onlineActivityTimelineRows").innerHTML = "";
        section.classList.add("hidden");
        return;
    }
    var rawCount = timeline.rawEventCount === null || typeof timeline.rawEventCount === "undefined"
        ? onlineActivityTimelineRows.length
        : timeline.rawEventCount;
    summary.innerText = onlineActivityTimelineRows.length + " timeline date" +
        (onlineActivityTimelineRows.length === 1 ? "" : "s") + " · " + rawCount + " underlying event" +
        (rawCount === 1 ? "" : "s") + (timeline.truncated ? " · showing the 100 highest-value entries" : "") +
        (timeline.partial ? " · some Canvas detail was unavailable" : "");
    toggle.classList.toggle("hidden", onlineActivityTimelineRows.length <= 3);
    toggle.innerText = "Show all activity";
    toggle.setAttribute("aria-expanded", "false");
    section.classList.remove("hidden");
    drawOnlineActivityTimeline();
}

function toggleOnlineActivityTimeline() {
    onlineActivityTimelineExpanded = !onlineActivityTimelineExpanded;
    var toggle = document.getElementById("onlineActivityTimelineToggle");
    toggle.innerText = onlineActivityTimelineExpanded ? "Show less" : "Show all activity";
    toggle.setAttribute("aria-expanded", onlineActivityTimelineExpanded ? "true" : "false");
    drawOnlineActivityTimeline();
}

function drawOnlineActivityTimeline() {
    var rows = document.getElementById("onlineActivityTimelineRows");
    rows.innerHTML = "";
    var visible = onlineActivityTimelineExpanded ? onlineActivityTimelineRows : onlineActivityTimelineRows.slice(0, 3);
    for (var i = 0; i < visible.length; i++) {
        var group = visible[i] || {};
        var row = document.createElement("div");
        row.className = "p-4 flex items-start gap-3";
        row.innerHTML = '<div class="h-9 w-9 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">' +
            '<span class="material-symbols-outlined text-[19px]" aria-hidden="true">' + getOnlineTimelineIcon(group) + '</span></div>' +
            '<div class="min-w-0 flex-1"><div class="text-xs font-black uppercase tracking-wider text-secondary">' + escapeHtml(group.displayDate || group.date || "Recent") + '</div>' +
            '<div class="text-sm font-bold text-gray-900 dark:text-white mt-1">' + escapeHtml(group.summary || "Course activity") + '</div>' +
            buildOnlineTimelineEventDetails(group.events || []) + '</div>';
        rows.appendChild(row);
    }
}

function buildOnlineTimelineEventDetails(events) {
    if (!events || !events.length) return "";
    var html = '<details class="mt-2"><summary class="cursor-pointer text-xs font-bold text-primary">View details</summary><ul class="mt-2 space-y-2">';
    for (var i = 0; i < events.length; i++) {
        var event = events[i] || {};
        html += '<li class="text-xs text-secondary"><span class="font-bold text-gray-800 dark:text-gray-200">' + escapeHtml(event.title || "Course activity") + '</span>' +
            (event.courseName ? ' · ' + escapeHtml(event.courseName) : '') + (event.at ? ' · ' + escapeHtml(formatDisplayDate(event.at)) : '') +
            (event.detail ? ' · ' + escapeHtml(event.detail) : '') + '</li>';
    }
    return html + '</ul></details>';
}

function buildOnlineActivityStrip(dailyRows) {
    var rows = dailyRows || [];
    var max = 1;
    for (var i = 0; i < rows.length; i++) {
        var rowTotal = rows[i].total !== null && typeof rows[i].total !== "undefined"
            ? Number(rows[i].total) || 0
            : (Number(rows[i].views) || 0) + (Number(rows[i].participations) || 0) + (Number(rows[i].submissions) || 0);
        max = Math.max(max, rowTotal);
    }
    var html = '<div class="flex items-end gap-1 h-12" role="img" aria-label="Fourteen day activity chart">';
    for (var d = 0; d < rows.length; d++) {
        var total = rows[d].total !== null && typeof rows[d].total !== "undefined"
            ? Number(rows[d].total) || 0
            : (Number(rows[d].views) || 0) + (Number(rows[d].participations) || 0) + (Number(rows[d].submissions) || 0);
        var height = total > 0 ? Math.max(12, Math.round((total / max) * 100)) : 4;
        html += '<div class="flex-1 rounded-t ' + (total > 0 ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-700') + '" style="height:' + height + '%" title="' +
            escapeHtml(rows[d].date + ': ' + total + ' activities') + '"></div>';
    }
    return html + '</div>';
}

function formatOnlineSubmissionLead(hours) {
    if (hours === null || typeof hours === "undefined" || isNaN(Number(hours))) return "N/A";
    var value = Number(hours);
    if (value < 0) return Math.abs(Math.round(value)) + "h after due";
    return Math.round(value) + "h before due";
}

function buildOnlineUnavailableMessage(message) {
    return '<div class="rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 p-3 text-xs text-amber-800 dark:text-amber-200">' +
        escapeHtml(message || "Canvas detail is unavailable.") + '</div>';
}

function getOnlineFlagClass(severity) {
    if (severity === "critical") return "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200";
    if (severity === "high") return "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-200";
    return "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200";
}

function formatOnlineMetric(value) {
    if (value === null || value === "" || typeof value === "undefined" || isNaN(Number(value))) return "N/A";
    return Number(value).toLocaleString("en-US");
}

function formatActivityDuration(totalSeconds) {
    if (totalSeconds === null || totalSeconds === "" || typeof totalSeconds === "undefined" || isNaN(Number(totalSeconds))) {
        return "N/A";
    }
    var seconds = Math.max(0, Math.floor(Number(totalSeconds)));
    var hours = Math.floor(seconds / 3600);
    var minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return hours + "h " + minutes + "m";
    if (minutes > 0) return minutes + "m";
    return seconds + "s";
}

function buildCanvasStarRating(level, label) {
    if (level === null || level === "" || typeof level === "undefined" || isNaN(parseInt(level, 10))) {
        return '<div class="text-sm text-gray-400" role="img" aria-label="' + escapeHtml(label) +
            ' level unavailable">Not available</div>';
    }

    var normalizedLevel = Math.max(0, Math.min(3, parseInt(level, 10)));
    var html = '<div class="flex items-center gap-1" role="img" aria-label="' +
        escapeHtml(label) + ' ' + normalizedLevel + ' out of 3">';
    for (var i = 1; i <= 3; i++) {
        var filled = i <= normalizedLevel;
        html += '<span aria-hidden="true" class="material-symbols-outlined text-[22px] ' +
            (filled ? 'text-amber-400' : 'text-gray-300 dark:text-gray-600') +
            '" style="font-variation-settings: \'FILL\' ' + (filled ? '1' : '0') +
            ', \'wght\' 500, \'GRAD\' 0, \'opsz\' 24;">star</span>';
    }
    html += '<span class="ml-1 text-xs font-bold text-secondary">' + normalizedLevel + '/3</span></div>';
    return html;
}

function buildOnlineStatusMetric(label, value, colorClass, helpText) {
    var title = helpText ? ' title="' + escapeHtml(helpText) + '"' : "";
    var displayValue = value !== null && value !== "" && typeof value !== "undefined" && !isNaN(Number(value))
        ? formatOnlineMetric(value)
        : String(value === null || typeof value === "undefined" || value === "" ? "N/A" : value);
    return '<div class="rounded-lg bg-gray-50 dark:bg-gray-800 p-3 text-center"' + title + '>' +
        '<div class="text-xl font-black ' + colorClass + '">' + escapeHtml(displayValue) + '</div>' +
        '<div class="text-[11px] font-medium text-secondary mt-1">' + escapeHtml(label) + '</div></div>';
}

function getOnlineCourseDetailsId(courseId) {
    return "online-course-details-" + String(courseId || "course").replace(/[^a-zA-Z0-9_-]/g, "-");
}

function buildOnlineCourseSummary(course) {
    var summary = course.summary || {};
    var severity = getOnlineEngagementRiskPresentation(summary.severity || "low");
    var activeDays = summary.activeDays7 === null || typeof summary.activeDays7 === "undefined"
        ? "Active days N/A"
        : summary.activeDays7 + " active day" + (summary.activeDays7 === 1 ? "" : "s") + " this week";
    var missing = summary.missingCount === null || typeof summary.missingCount === "undefined"
        ? "Missing N/A"
        : summary.missingCount + " missing";
    var nextDue = summary.nextDueItem && summary.nextDueItem.dueAt
        ? "Next due " + formatOnlineActivityDate(summary.nextDueItem.dueAt)
        : "No upcoming assignment found";
    var html = '<div class="p-5 sm:p-6 flex flex-col gap-4">';
    html += '<div class="flex items-start justify-between gap-4"><div class="min-w-0">';
    html += '<div class="text-[10px] font-black uppercase tracking-wider text-primary">Online course</div>';
    html += '<h5 class="text-lg font-bold text-gray-900 dark:text-white mt-1">' + escapeHtml(course.name || "Unknown Course") + '</h5></div>';
    html += '<div class="text-right shrink-0"><div class="text-[10px] uppercase tracking-wider text-secondary font-bold">Current grade</div>';
    html += '<div class="text-xl font-black text-gray-900 dark:text-white">' + escapeHtml(course.grade || "N/A") + '</div></div></div>';
    html += '<div class="text-sm text-gray-700 dark:text-gray-300"><span class="font-semibold">Last meaningful activity:</span> ' +
        escapeHtml(formatOnlineActivityDate(summary.lastMeaningfulActivityAt)) + '</div>';
    html += '<div class="text-xs text-secondary flex flex-wrap gap-x-2 gap-y-1"><span>' + escapeHtml(activeDays) + '</span><span aria-hidden="true">·</span><span>' +
        escapeHtml(missing) + '</span><span aria-hidden="true">·</span><span>' + escapeHtml(nextDue) + '</span></div>';
    html += '<div class="flex flex-wrap items-center justify-between gap-3"><span class="px-2.5 py-1 rounded-full text-xs font-black uppercase ' + severity.badge + '">' +
        escapeHtml(summary.severityLabel || severity.label) + '</span>';
    html += '<button type="button" data-online-course-toggle class="px-3 py-2 text-xs font-bold text-primary rounded-lg hover:bg-primary/10 transition-colors">View course details</button></div></div>';
    return html;
}

function buildOnlineAnalyticsDetails(course) {
    var analytics = course.canvasAnalytics || {};
    if (analytics.available === false) return buildOnlineUnavailableMessage(analytics.message || "Comparative Canvas analytics are unavailable.");
    var html = '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">';
    html += '<div class="rounded-lg border border-border-light dark:border-border-dark p-3"><div class="text-xs font-bold mb-2">Page-view level</div>' +
        buildCanvasStarRating(analytics.pageViewsLevel, "Page-view activity") + '<div class="text-xs text-secondary mt-2">' + formatOnlineMetric(analytics.pageViews) + ' views' +
        (analytics.maxPageViews === null || typeof analytics.maxPageViews === "undefined" ? '' : ' · Course max ' + formatOnlineMetric(analytics.maxPageViews)) + '</div></div>';
    html += '<div class="rounded-lg border border-border-light dark:border-border-dark p-3"><div class="text-xs font-bold mb-2">Participation level</div>' +
        buildCanvasStarRating(analytics.participationsLevel, "Participation activity") + '<div class="text-xs text-secondary mt-2">' + formatOnlineMetric(analytics.participations) + ' participations' +
        (analytics.maxParticipations === null || typeof analytics.maxParticipations === "undefined" ? '' : ' · Course max ' + formatOnlineMetric(analytics.maxParticipations)) + '</div></div></div>';
    html += '<div class="text-xs text-secondary mt-3">Total Canvas activity time: ' + escapeHtml(formatActivityDuration(analytics.totalActivitySeconds)) +
        ' · Last Canvas access: ' + escapeHtml(formatDisplayDate(analytics.lastCanvasAccessAt)) + '</div>';
    return html;
}

function buildOnlineAssignmentDetails(course) {
    var behavior = course.assignmentBehavior || {};
    var timing = course.assignmentTiming || course.tardiness || {};
    if (behavior.available === false) return buildOnlineUnavailableMessage(behavior.message);
    var nextDue = behavior.nextDueItem;
    var recovery = behavior.highestValueRecoveryItem;
    var html = '<div class="grid grid-cols-2 sm:grid-cols-4 gap-2">';
    html += buildOnlineStatusMetric("Avg. lead time", formatOnlineSubmissionLead(behavior.averageLeadHours), "text-slate-800 dark:text-slate-100", "Average time between submission and due date.");
    html += buildOnlineStatusMetric("Last-minute rate", behavior.lastMinuteRate === null ? "N/A" : behavior.lastMinuteRate + "%", "text-orange-600 dark:text-orange-400", "Recent submissions made within 24 hours of the due date.");
    html += buildOnlineStatusMetric("Late/missing streak", behavior.lateMissingStreak, "text-red-600 dark:text-red-400", "Consecutive recent assignments categorized as late or missing.");
    html += buildOnlineStatusMetric("Viewed, not submitted", behavior.pageViewEvidenceAvailable === false ? "N/A" : behavior.viewedNotSubmittedCount, "text-amber-600 dark:text-amber-400", "Assignments viewed without an available submission.");
    html += '</div><div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">';
    html += '<div class="rounded-lg bg-gray-50 dark:bg-gray-800 p-3"><div class="text-[11px] font-black uppercase tracking-wider text-secondary">Next due assignment</div><div class="text-sm font-bold mt-1">' +
        escapeHtml(nextDue ? nextDue.title : "No upcoming assignment found") + '</div><div class="text-xs text-secondary mt-1">' + escapeHtml(nextDue ? formatDisplayDate(nextDue.dueAt) : "") + '</div></div>';
    html += '<div class="rounded-lg bg-gray-50 dark:bg-gray-800 p-3"><div class="text-[11px] font-black uppercase tracking-wider text-secondary">Highest-value recovery item</div><div class="text-sm font-bold mt-1">' +
        escapeHtml(recovery ? recovery.title : "No recoverable past assignment found") + '</div><div class="text-xs text-secondary mt-1">' +
        escapeHtml(recovery && recovery.pointsPossible !== null ? recovery.pointsPossible + " points" : "") + '</div></div></div>';
    html += '<div class="text-xs text-secondary mt-3">On time: ' + formatOnlineMetric(timing.onTime) + ' · Late: ' + formatOnlineMetric(timing.late) +
        ' · Missing: ' + formatOnlineMetric(timing.missing) + ' · Other: ' + formatOnlineMetric(timing.floating) + '</div>';
    return html;
}

function buildOnlineModuleDetails(course) {
    var week = course.courseWeek || {};
    var requirements = course.moduleRequirements || {};
    var html = '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">';
    html += '<div class="rounded-lg bg-gray-50 dark:bg-gray-800 p-3"><div class="text-[11px] font-black uppercase tracking-wider text-secondary">' +
        escapeHtml(week.estimated ? "Estimated current course section" : "Current course week") + '</div><div class="text-sm font-bold mt-1">' +
        escapeHtml(week.moduleName || week.label || "Not available") + '</div><div class="text-xs text-secondary mt-1">' +
        escapeHtml(week.label || "") + (week.matchMethod ? ' · ' + escapeHtml(String(week.matchMethod).replace(/_/g, " ")) : '') + '</div></div>';
    if (requirements.available === false) {
        html += buildOnlineUnavailableMessage(requirements.message);
    } else {
        html += '<div class="rounded-lg bg-gray-50 dark:bg-gray-800 p-3" title="Canvas completion requirements may not include every graded activity needed to succeed."><div class="text-[11px] font-black uppercase tracking-wider text-secondary">Canvas module requirements</div>';
        html += '<div class="text-sm font-bold mt-1">' + formatOnlineMetric(requirements.requiredItemsCompleted) + ' of ' + formatOnlineMetric(requirements.requiredItemsTotal) + ' marked complete</div>';
        html += '<div class="text-xs text-secondary mt-1">' + formatOnlineMetric(requirements.completedModules) + ' of ' + formatOnlineMetric(requirements.totalModules) + ' modules complete · ' + formatOnlineMetric(requirements.lockedModules) + ' locked</div>';
        if (requirements.complete === false) {
            html += '<div class="text-xs text-amber-700 dark:text-amber-300 mt-2">' + escapeHtml(requirements.message || "Some module items were unavailable.") + '</div>';
        }
        html += '</div>';
    }
    html += '</div>';
    if (requirements.oldestIncompleteRequiredItem) {
        html += '<div class="text-xs text-secondary mt-3"><span class="font-bold">Oldest incomplete required item:</span> ' +
            escapeHtml(requirements.oldestIncompleteRequiredItem.title) + ' · ' + escapeHtml(requirements.oldestIncompleteRequiredItem.moduleName) + '</div>';
    }
    return html;
}

function buildOnlineSignals(course) {
    var signals = course.signals || course.flags || [];
    if (!signals.length) return '<p class="text-xs text-secondary">No major course-level signals were found.</p>';
    var html = '<div class="flex flex-wrap gap-2">';
    for (var i = 0; i < signals.length; i++) {
        html += '<span class="px-2.5 py-1.5 rounded-lg text-xs font-bold ' + getOnlineFlagClass(signals[i].severity) + '">' +
            escapeHtml(signals[i].label || "Engagement signal") + '<span class="font-normal"> · ' + escapeHtml(signals[i].evidence || "") + '</span></span>';
    }
    return html + '</div>';
}

function buildOnlineCourseDetails(course) {
    var engagement = course.engagement || {};
    var html = '<div class="p-5 sm:p-6 border-t border-border-light dark:border-border-dark space-y-6">';
    html += '<section><h6 class="text-sm font-bold text-gray-900 dark:text-white mb-3">Engagement</h6>';
    if (engagement.available === false) html += buildOnlineUnavailableMessage(engagement.message);
    else {
        html += '<div class="grid grid-cols-2 sm:grid-cols-4 gap-2">';
        html += buildOnlineStatusMetric("Active days · 7d", engagement.activeDays7, "text-primary", "Meaningful activity days in the last seven days.");
        html += buildOnlineStatusMetric("Active days · 14d", engagement.activeDays14, "text-primary", "Meaningful activity days in the last fourteen days.");
        html += buildOnlineStatusMetric("Active days · 30d", engagement.activeDays30, "text-primary", "Meaningful activity days in the last thirty days.");
        html += buildOnlineStatusMetric("Days inactive", engagement.daysSinceMeaningfulActivity, "text-slate-700 dark:text-slate-200", "Days since the latest meaningful activity.");
        html += '</div><div class="text-xs text-secondary mt-3">Views this week: ' + formatOnlineMetric(engagement.currentWeekViews) +
            ' · Participations this week: ' + formatOnlineMetric(engagement.currentWeekParticipations) +
            ' · Recent submissions: ' + formatOnlineMetric(engagement.recentSubmissionCount) + '</div>';
    }
    html += '</section><section><h6 class="text-sm font-bold text-gray-900 dark:text-white mb-3">Assignment behavior</h6>' + buildOnlineAssignmentDetails(course) + '</section>';
    html += '<section><h6 class="text-sm font-bold text-gray-900 dark:text-white mb-3">Current course week and requirements</h6>' + buildOnlineModuleDetails(course) + '</section>';
    html += '<section><h6 class="text-sm font-bold text-gray-900 dark:text-white mb-3">Raw Canvas analytics</h6>' + buildOnlineAnalyticsDetails(course) + '</section>';
    html += '<section><h6 class="text-sm font-bold text-gray-900 dark:text-white mb-3">Course signals</h6>' + buildOnlineSignals(course) + '</section></div>';
    return html;
}

function toggleOnlineCourseDetails(courseId) {
    var key = String(courseId || "");
    expandedOnlineCourseIds[key] = !expandedOnlineCourseIds[key];
    var details = document.getElementById(getOnlineCourseDetailsId(key));
    var button = document.querySelector('[data-online-course-id="' + key.replace(/"/g, '\\"') + '"]');
    if (details) details.classList.toggle("hidden", !expandedOnlineCourseIds[key]);
    if (button) {
        button.setAttribute("aria-expanded", expandedOnlineCourseIds[key] ? "true" : "false");
        button.innerText = expandedOnlineCourseIds[key] ? "Hide course details" : "View course details";
    }
}

function buildOnlineActivityCard(course) {
    var card = document.createElement("article");
    var courseId = String(course.courseId || "course");
    var detailsId = getOnlineCourseDetailsId(courseId);
    var isExpanded = !!expandedOnlineCourseIds[courseId];
    card.className = "bg-white dark:bg-surface-dark rounded-lg border border-border-light dark:border-border-dark shadow-sm overflow-hidden";
    card.innerHTML = buildOnlineCourseSummary(course) + '<div id="' + escapeHtml(detailsId) + '" class="' + (isExpanded ? '' : 'hidden') + '">' + buildOnlineCourseDetails(course) + '</div>';
    var button = card.querySelector("[data-online-course-toggle]");
    if (button) {
        button.setAttribute("data-online-course-id", courseId);
        button.setAttribute("aria-expanded", isExpanded ? "true" : "false");
        button.setAttribute("aria-controls", detailsId);
        button.innerText = isExpanded ? "Hide course details" : "View course details";
        button.addEventListener("click", function () { toggleOnlineCourseDetails(courseId); });
    }
    return card;
}

// ═══════════ TAB SWITCHING ═══════════
function loadAccessBootstrap() {
    try {
        if (typeof google === "undefined" || !google.script || !google.script.run) {
            finishIdentityTransition();
            return;
        }

        google.script.run
            .withSuccessHandler(applyAppBootstrap)
            .withFailureHandler(function (err) {
                applyWatchListAccess({ allowed: false });
                applyManagerPageAccess({ allowed: false });
                applyAdminPanelAccess({ allowed: false });
                finishIdentityTransition();
                showError("Could not load access settings: " + (err && err.message ? err.message : String(err)));
            })
            .getAdminPanelBootstrap();
    } catch (e) {
        applyWatchListAccess({ allowed: false });
        applyManagerPageAccess({ allowed: false });
        applyAdminPanelAccess({ allowed: false });
        finishIdentityTransition();
        showError("Could not load access settings: " + e.message);
    }
}

function loadWatchListAccess() {
    loadAccessBootstrap();
}

function applyAppBootstrap(data) {
    try {
        currentAccess = data && data.access ? data.access : null;
        runtimeConfig = data && data.runtimeConfig ? data.runtimeConfig : { features: {} };
        applyRuntimeFeatureConfig();
        applyImpersonationBootstrap(data && data.impersonation ? data.impersonation : null);
        applyAdminRoleDefinitions(data && data.roles ? data.roles : []);
        applyWatchListAccess(currentAccess || { allowed: false });
        applyManagerPageAccess(currentAccess || { allowed: false });
        applyAdminPanelAccess(currentAccess || { allowed: false });
        if (data && data.users) renderAdminUsers(data.users);
        if (data && data.assignments) renderCoachAssignments(data.assignments);
        if (data && data.auditLog) renderAuditLog(data.auditLog);
        updateImpersonationWriteControls();
    } catch (e) {
        showError("The selected view loaded with a display error: " + e.message);
    } finally {
        finishIdentityTransition();
    }
}

function isRuntimeFeatureEnabled(featureName) {
    return !!(runtimeConfig && runtimeConfig.features && runtimeConfig.features[featureName] === true);
}

function applyRuntimeFeatureConfig() {
    var engagementEnabled = isRuntimeFeatureEnabled("coachingEngagement");
    var engagementButton = document.getElementById("tabEngagement");
    if (!engagementEnabled) {
        engagementButton.classList.add("hidden");
        engagementButton.disabled = true;
        resetCoachingEngagementState();
    } else {
        engagementButton.disabled = false;
    }

    var onlineActivityEnabled = isRuntimeFeatureEnabled("onlineActivity");
    document.getElementById("tabOnline").disabled = !onlineActivityEnabled;
    if (!onlineActivityEnabled) resetOnlineActivityState();

    var onlineStudentsEnabled = isRuntimeFeatureEnabled("onlineStudents");
    var onlineStudentsButton = document.getElementById("tabOnlineStudents");
    onlineStudentsButton.disabled = !onlineStudentsEnabled;
    if (!onlineStudentsEnabled) onlineStudentsButton.classList.add("hidden");

    var adminEnabled = isRuntimeFeatureEnabled("adminPanel");
    var adminButton = document.getElementById("tabAdmin");
    var managerButton = document.getElementById("tabManager");
    adminButton.disabled = !adminEnabled;
    managerButton.disabled = !adminEnabled;
    if (!adminEnabled) adminButton.classList.add("hidden");
    if (!adminEnabled) managerButton.classList.add("hidden");

    var interventionsEnabled = isRuntimeFeatureEnabled("interventions");
    if (!interventionsEnabled) document.getElementById("interventionPanel").classList.add("hidden");
    document.getElementById("watchStatusFilterGroup").classList.toggle("hidden", !interventionsEnabled);
    document.getElementById("watchFollowupHeader").classList.toggle("hidden", !interventionsEnabled);

    var studentPatternsEnabled = isRuntimeFeatureEnabled("studentPatterns");
    document.getElementById("watchPatternFilterGroup").classList.toggle("hidden", !studentPatternsEnabled);
    document.getElementById("watchPatternHeader").classList.toggle("hidden", !studentPatternsEnabled);
    updateWatchFilterControls();

    if (!isRuntimeFeatureEnabled("personalWatchLists")) {
        document.getElementById("watchViewSwitcher").classList.add("hidden");
        document.getElementById("watchPersonalHeader").classList.add("hidden");
    }
}

function applyImpersonationBootstrap(state) {
    impersonationState = state || { available: false, active: false, users: [] };
    impersonationState.available =
        (isRuntimeFeatureEnabled("impersonation") || isRuntimeFeatureEnabled("rolePreviews")) &&
        impersonationState.available === true;
    isImpersonating = impersonationState.active === true;

    var controls = document.getElementById("impersonationControls");
    var select = document.getElementById("impersonationUserSelect");
    var startButton = document.getElementById("impersonationStartButton");
    var banner = document.getElementById("impersonationBanner");
    var users = impersonationState.users || [];
    var canImpersonateUsers = impersonationState.canImpersonateUsers === true;
    var canPreviewRoles = impersonationState.canPreviewRoles === true;
    var presentationOnly = canPreviewRoles && !canImpersonateUsers;
    var combinedModes = canPreviewRoles && canImpersonateUsers;
    var emptyPrompt = combinedModes
        ? "Choose a person or Presentation mode..."
        : (presentationOnly ? "Choose a role to present..." : "Choose an active user...");

    controls.classList.toggle("hidden", !impersonationState.available);
    controls.classList.toggle("flex", impersonationState.available);
    document.getElementById("impersonationControlLabel").innerText = combinedModes
        ? "View as"
        : (presentationOnly ? "Presentation view" : "Impersonate user");
    document.getElementById("impersonationStartButtonLabel").innerText = combinedModes
        ? "Open view"
        : (presentationOnly ? "Switch view" : "View as user");
    select.innerHTML = "";
    var emptyOption = document.createElement("option");
    emptyOption.value = "";
    emptyOption.textContent = emptyPrompt;
    select.appendChild(emptyOption);
    for (var i = 0; i < users.length; i++) {
        var option = document.createElement("option");
        var fullName = users[i].name || "Name unavailable";
        option.value = users[i].email || "";
        option.textContent = users[i].isPersona
            ? "Role preview — " + users[i].role + " (fictional)"
            : users[i].role + " — " + fullName + " — " + users[i].email;
        option.setAttribute("data-full-name", fullName);
        option.setAttribute("data-email", users[i].email || "");
        option.setAttribute("data-role", users[i].role || "");
        option.setAttribute("data-is-persona", users[i].isPersona ? "true" : "false");
        select.appendChild(option);
    }
    if (isImpersonating && impersonationState.effectiveUser) {
        select.value = impersonationState.effectiveUser.email || "";
    }
    select.disabled = isImpersonating;
    startButton.disabled = isImpersonating;
    startButton.classList.toggle("opacity-50", isImpersonating);

    banner.classList.toggle("hidden", !isImpersonating);
    if (impersonationExpiryTimer) {
        clearTimeout(impersonationExpiryTimer);
        impersonationExpiryTimer = null;
    }
    if (isImpersonating) {
        var actor = impersonationState.actor || {};
        var effective = impersonationState.effectiveUser || {};
        document.getElementById("impersonationBannerTitle").innerText = effective.isPersona
            ? "Presentation role preview is active"
            : "Impersonation is active — changes are saved";
        var actorLabel = actor.name ? actor.name + " (" + actor.email + ")" : (actor.email || "Administrator");
        var effectiveLabel = effective.isPersona
            ? effective.role + " role preview"
            : (effective.name ? effective.name + " (" + effective.email + ")" : (effective.email || "another user"));
        var expiryText = impersonationState.expiresAt
            ? new Date(impersonationState.expiresAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
            : "soon";
        document.getElementById("impersonationBannerText").innerText =
            actorLabel + " is using the app as " + effectiveLabel + ". " +
            (effective.isPersona
                ? "Real data changes are blocked; demo Watchlist changes reset when this preview ends. "
                : "Actions use this user's permissions and update their real records. Your administrator identity is recorded in the audit log. ") +
            "Session expires at " + expiryText + ".";
        var expiresAtMs = new Date(impersonationState.expiresAt).getTime();
        if (!isNaN(expiresAtMs)) {
            impersonationExpiryTimer = setTimeout(function () {
                window.location.reload();
            }, Math.max(0, expiresAtMs - new Date().getTime() + 1000));
        }
    }
    updateImpersonationUserPreview();
    updateImpersonationWriteControls();
}

function isFictionalRolePreviewActive() {
    return !!(isImpersonating && impersonationState && impersonationState.effectiveUser &&
        impersonationState.effectiveUser.isPersona === true);
}

function isImpersonationReadOnly() {
    return !!(isImpersonating && (isFictionalRolePreviewActive() ||
        (currentAccess && currentAccess.readOnly === true)));
}

function getCurrentUserWriteContext() {
    return {
        effectiveEmail: currentAccess ? currentAccess.email || "" : "",
        impersonationStartedAt: currentAccess ? currentAccess.impersonationStartedAt || "" : ""
    };
}

function updateImpersonationUserPreview() {
    var select = document.getElementById("impersonationUserSelect");
    var preview = document.getElementById("impersonationUserPreview");
    var option = select && select.selectedIndex >= 0 ? select.options[select.selectedIndex] : null;
    if (!option || !option.value) {
        preview.innerText = impersonationState.canPreviewRoles === true &&
            impersonationState.canImpersonateUsers === true
            ? "Choose a real user or one of your fictional Presentation modes."
            : (impersonationState.canPreviewRoles === true
                ? "Switch safely between fictional role views."
                : "Use the app as an active Coach or administrator, including their permitted actions.");
        return;
    }
    if (option.getAttribute("data-is-persona") === "true") {
        preview.innerText = "Fictional, read-only preview of this role. No real account is used.";
        return;
    }
    preview.innerText = (option.getAttribute("data-role") || "User") + " · " +
        (option.getAttribute("data-full-name") || "Name unavailable") + " · " +
        (option.getAttribute("data-email") || option.value);
}

function updateImpersonationWriteControls() {
    var readOnly = isImpersonationReadOnly();
    var ids = [
        "adminNewUserButton",
        "adminSaveUserButton",
        "assignmentSaveButton",
        "interventionFormToggle",
        "interventionSaveButton"
    ];
    for (var i = 0; i < ids.length; i++) {
        var element = document.getElementById(ids[i]);
        if (!element) continue;
        element.disabled = readOnly;
        element.classList.toggle("opacity-50", readOnly);
        element.classList.toggle("cursor-not-allowed", readOnly);
        if (readOnly) element.title = "Exit Presentation mode before changing real data.";
        else element.removeAttribute("title");
    }

    var dynamicControls = document.querySelectorAll("[data-assignment-index], [data-personal-watch-toggle]");
    for (var d = 0; d < dynamicControls.length; d++) {
        var demoWatchToggle = dynamicControls[d].hasAttribute("data-personal-watch-toggle") &&
            isFictionalRolePreviewActive();
        var disabledForImpersonation = readOnly && !demoWatchToggle;
        dynamicControls[d].disabled = disabledForImpersonation;
        dynamicControls[d].classList.toggle("opacity-50", disabledForImpersonation);
        dynamicControls[d].classList.toggle("cursor-not-allowed", disabledForImpersonation);
        if (disabledForImpersonation) {
            dynamicControls[d].title = "Exit Presentation mode before changing real data.";
        } else if (demoWatchToggle) {
            dynamicControls[d].title = "Demo only. This Watchlist change resets when the role preview ends.";
        } else {
            dynamicControls[d].removeAttribute("title");
        }
    }
}

function startSelectedImpersonation() {
    if (!isRuntimeFeatureEnabled("impersonation") && !isRuntimeFeatureEnabled("rolePreviews")) return;
    var targetEmail = document.getElementById("impersonationUserSelect").value;
    if (!targetEmail) {
        showError(impersonationState && impersonationState.canPreviewRoles === true
            ? "Choose a user or an available Presentation mode."
            : "Choose an active user to impersonate.");
        return;
    }
    hideError();
    var selectedOption = document.getElementById("impersonationUserSelect").selectedOptions[0];
    var selectedName = selectedOption ? selectedOption.getAttribute("data-full-name") : "";
    var selectedIsPersona = selectedOption && selectedOption.getAttribute("data-is-persona") === "true";
    showIdentityTransition(
        selectedIsPersona ? "Starting Presentation mode" : "Starting impersonation",
        "Loading " + (selectedName || targetEmail) + " and applying the selected role permissions."
    );
    document.getElementById("impersonationStartButton").disabled = true;
    google.script.run
        .withSuccessHandler(function () {
            resetIdentityScopedClientState();
            loadAccessBootstrap();
        })
        .withFailureHandler(function (err) {
            finishIdentityTransition();
            document.getElementById("impersonationStartButton").disabled = false;
            showError("Could not start impersonation: " + (err && err.message ? err.message : String(err)));
        })
        .startUserImpersonation(targetEmail);
}

function stopCurrentImpersonation() {
    showIdentityTransition(
        "Ending impersonation",
        "Restoring your administrator permissions and refreshing the application."
    );
    document.getElementById("impersonationStopButton").disabled = true;
    google.script.run
        .withSuccessHandler(function () {
            resetIdentityScopedClientState();
            loadAccessBootstrap();
        })
        .withFailureHandler(function (err) {
            finishIdentityTransition();
            document.getElementById("impersonationStopButton").disabled = false;
            showError("Could not stop impersonation: " + (err && err.message ? err.message : String(err)));
        })
        .stopUserImpersonation();
}

function applyAdminRoleDefinitions(definitions) {
    adminRoleDefinitions = {};
    for (var i = 0; i < definitions.length; i++) {
        var definition = definitions[i] || {};
        if (definition.role) adminRoleDefinitions[definition.role] = definition;
    }

    var select = document.getElementById("adminUserRole");
    if (select && definitions.length) {
        var selected = select.value || "Coach";
        select.innerHTML = "";
        var roleOrder = ["Coach", "Access Manager", "Super Admin"];
        for (var r = 0; r < roleOrder.length; r++) {
            if (!adminRoleDefinitions[roleOrder[r]]) continue;
            var option = document.createElement("option");
            option.value = roleOrder[r];
            option.innerText = roleOrder[r];
            select.appendChild(option);
        }
        select.value = adminRoleDefinitions[selected] ? selected : "Coach";
    }
    renderAdminRoleGuide();
    updateAdminRoleDescription();
}

function renderAdminRoleGuide() {
    var guide = document.getElementById("adminRoleGuide");
    if (!guide) return;
    var roleOrder = ["Coach", "Access Manager", "Super Admin"];
    var html = "";
    for (var i = 0; i < roleOrder.length; i++) {
        var definition = adminRoleDefinitions[roleOrder[i]];
        if (!definition) continue;
        var permissions = definition.permissions || {};
        var accessLabel = permissions.canChangeRoles
            ? "Can manage roles and permissions"
            : (definition.role === "Access Manager" ? "Cannot change roles or permissions" : "No Admin-page access");
        html += '<article class="rounded-lg border border-border-light dark:border-border-dark bg-gray-50 dark:bg-gray-800 p-4">' +
            '<h5 class="font-black text-gray-900 dark:text-white">' + escapeHtml(definition.role) + '</h5>' +
            '<p class="text-xs text-secondary leading-relaxed mt-2">' + escapeHtml(definition.description || "") + '</p>' +
            '<p class="text-[11px] font-bold mt-3 ' + (permissions.canChangeRoles ? 'text-primary' : 'text-secondary') + '">' +
            escapeHtml(accessLabel) + '</p></article>';
    }
    guide.innerHTML = html;
}

function applyWatchListAccess(access) {
    canViewWatchList = !!(access && access.allowed && access.canViewWatchList);
    canMaintainPersonalWatchList = isRuntimeFeatureEnabled("personalWatchLists") &&
        !!(access && access.allowed && access.canMaintainPersonalWatchList);
    var watchButton = document.getElementById("tabWatch");
    var watchTab = document.getElementById("watchListTabContent");
    if (canViewWatchList) {
        watchButton.classList.remove("hidden");
    } else {
        var wasShowingProtectedTab = watchButton.classList.contains("active") || watchTab.classList.contains("flex");
        watchButton.classList.add("hidden");
        watchButton.classList.remove("active");
        watchTab.classList.add("hidden");
        watchTab.classList.remove("flex");
        watchListRows = [];
        watchListLoaded = false;
        watchListLoading = false;
        canMaintainPersonalWatchList = false;
        document.getElementById("watchListRows").innerHTML = "";
        document.getElementById("watchListEmpty").classList.add("hidden");
        if (wasShowingProtectedTab) switchTab("dashboard");
    }
}

function applyManagerPageAccess(access) {
    var managerRole = access && (access.role === "Access Manager" || access.role === "Super Admin");
    canViewManagerPages = !!(access && access.allowed && access.canViewManagerPages && managerRole);
    var managerButton = document.getElementById("tabManager");
    var managerTab = document.getElementById("managerOverviewTabContent");
    var onlineStudentsButton = document.getElementById("tabOnlineStudents");
    var onlineStudentsTab = document.getElementById("onlineStudentsTabContent");

    if (canViewManagerPages) {
        managerButton.classList.toggle("hidden", !isRuntimeFeatureEnabled("adminPanel"));
        onlineStudentsButton.classList.toggle("hidden", !isRuntimeFeatureEnabled("onlineStudents"));
        return;
    }

    var wasShowingManagerPage = managerButton.classList.contains("active") || managerTab.classList.contains("flex") ||
        onlineStudentsButton.classList.contains("active") || onlineStudentsTab.classList.contains("flex");
    managerButton.classList.add("hidden");
    managerButton.classList.remove("active");
    managerTab.classList.add("hidden");
    managerTab.classList.remove("flex");
    onlineStudentsButton.classList.add("hidden");
    onlineStudentsButton.classList.remove("active");
    onlineStudentsTab.classList.add("hidden");
    onlineStudentsTab.classList.remove("flex");
    managerOverviewRows = [];
    managerOverviewLoaded = false;
    managerOverviewLoading = false;
    onlineStudentsRows = [];
    onlineStudentsLoaded = false;
    onlineStudentsLoading = false;
    document.getElementById("managerRows").innerHTML = "";
    document.getElementById("managerEmpty").classList.add("hidden");
    document.getElementById("onlineStudentsRows").innerHTML = "";
    document.getElementById("onlineStudentsEmpty").classList.add("hidden");
    if (wasShowingManagerPage) switchTab("dashboard");
}

function applyAdminPanelAccess(access) {
    canViewAdminPanel = isRuntimeFeatureEnabled("adminPanel") &&
        !!(access && access.allowed && access.canViewManagerPages &&
            (access.role === "Access Manager" || access.role === "Super Admin") &&
            (access.canManageUsers || access.canManageAssignments));
    var adminButton = document.getElementById("tabAdmin");
    var adminTab = document.getElementById("adminTabContent");
    var status = document.getElementById("adminStatusText");

    if (canViewAdminPanel) {
        adminButton.classList.remove("hidden");
        status.innerText = "Signed in as " + (access.email || "unknown") + " - " + (access.role || "User");
    } else {
        var wasShowingAdmin = adminButton.classList.contains("active") || adminTab.classList.contains("flex");
        adminButton.classList.add("hidden");
        adminButton.classList.remove("active");
        adminTab.classList.add("hidden");
        adminTab.classList.remove("flex");
        if (status) status.innerText = "Admin access is not enabled for this account.";
        if (wasShowingAdmin) switchTab("dashboard");
    }
}

function loadOnlineStudents(forceRefresh) {
    if (!isRuntimeFeatureEnabled("onlineStudents")) return;
    if (!canViewManagerPages) {
        applyManagerPageAccess({ allowed: false });
        return;
    }
    if (onlineStudentsLoaded && !forceRefresh) {
        renderFilteredOnlineStudents();
        return;
    }
    if (onlineStudentsLoading) return;

    var loading = document.getElementById("onlineStudentsLoadingState");
    onlineStudentsLoading = true;
    loading.classList.remove("hidden");
    document.getElementById("onlineStudentsEmpty").classList.add("hidden");
    document.getElementById("onlineStudentsRows").innerHTML = "";
    document.getElementById("onlineStudentsSummary").innerText = "Loading synchronized online student roster...";

    try {
        if (typeof google === "undefined" || !google.script || !google.script.run) {
            throw new Error("google.script.run not available. Deploy this via Google Apps Script.");
        }

        google.script.run
            .withSuccessHandler(renderOnlineStudents)
            .withFailureHandler(function (err) {
                loading.classList.add("hidden");
                onlineStudentsLoading = false;
                onlineStudentsLoaded = false;
                var message = "Could not load online students: " +
                    (err && err.message ? err.message : String(err));
                document.getElementById("onlineStudentsSummary").innerText = message;
                showOnlineStudentsEmpty(message);
            })
            .getOnlineStudentsData();
    } catch (e) {
        loading.classList.add("hidden");
        onlineStudentsLoading = false;
        onlineStudentsLoaded = false;
        document.getElementById("onlineStudentsSummary").innerText = e.message;
        showOnlineStudentsEmpty(e.message);
    }
}

function renderOnlineStudents(data) {
    document.getElementById("onlineStudentsLoadingState").classList.add("hidden");
    onlineStudentsLoading = false;
    if (!data || data.error) {
        onlineStudentsRows = [];
        onlineStudentsLoaded = false;
        var message = data && data.error ? data.error : "Online student data was unavailable.";
        document.getElementById("onlineStudentsSummary").innerText = message;
        showOnlineStudentsEmpty(message);
        return;
    }

    onlineStudentsRows = data.rows || [];
    onlineStudentsLoaded = true;
    var summary = onlineStudentsRows.length +
        (onlineStudentsRows.length === 1 ? " online student" : " online students");
    if (data.isPersonaSample) summary = "Fictional role preview - " + summary;
    if (data.lastUpdated) summary += " - Synced " + new Date(data.lastUpdated).toLocaleString();
    document.getElementById("onlineStudentsSummary").innerText = summary;
    renderFilteredOnlineStudents();
}

function renderFilteredOnlineStudents() {
    var query = document.getElementById("onlineStudentsSearchInput").value.trim().toLowerCase();
    var filtered = [];

    for (var i = 0; i < onlineStudentsRows.length; i++) {
        var row = onlineStudentsRows[i];
        var haystack = ((row.studentName || "") + " " + (row.iNumber || "")).toLowerCase();
        if (!query || haystack.indexOf(query) !== -1) filtered.push(row);
    }

    var body = document.getElementById("onlineStudentsRows");
    body.innerHTML = "";
    if (filtered.length === 0) {
        showOnlineStudentsEmpty(onlineStudentsRows.length === 0
            ? "No active online students were found in the synchronized roster."
            : "No online students match the current search.");
        return;
    }

    document.getElementById("onlineStudentsEmpty").classList.add("hidden");
    for (var r = 0; r < filtered.length; r++) {
        body.appendChild(buildOnlineStudentRow(filtered[r]));
    }
}

function buildOnlineStudentRow(row) {
    var tr = document.createElement("tr");
    tr.className = "hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors";
    tr.onclick = function () { openOnlineStudent(row); };
    tr.innerHTML =
        '<td class="px-4 py-3 font-bold text-gray-900 dark:text-white">' +
        escapeHtml(row.studentName || "Unknown Student") +
        (row.isPersonaSample ? '<div class="mt-1 text-[10px] font-black uppercase tracking-wide text-primary">Fictional example</div>' : '') + '</td>' +
        '<td class="px-4 py-3 text-secondary">' + escapeHtml(row.iNumber || "N/A") + '</td>';
    return tr;
}

function showOnlineStudentsEmpty(message) {
    document.getElementById("onlineStudentsRows").innerHTML = "";
    var empty = document.getElementById("onlineStudentsEmpty");
    empty.innerText = message;
    empty.classList.remove("hidden");
}

function openOnlineStudent(row) {
    if (!row || !row.iNumber) return;
    if (row.isPersonaSample && !row.isFakeStudent) {
        showError("This is fictional role-preview data, so it cannot open a real student record.");
        return;
    }
    document.getElementById("searchInput").value = row.iNumber;
    searchStudent("online");
}

function loadWatchList() {
    if (watchListLoading) return;
    if (!canViewWatchList) {
        applyWatchListAccess({ allowed: false });
        return;
    }

    watchListLoading = true;
    var loading = document.getElementById("watchListLoadingState");
    var empty = document.getElementById("watchListEmpty");
    var rows = document.getElementById("watchListRows");
    document.getElementById("watchListUpdated").innerText = "Loading risk snapshot...";
    loading.classList.remove("hidden");
    empty.classList.add("hidden");
    rows.innerHTML = "";

    try {
        if (typeof google === "undefined" || !google.script || !google.script.run) {
            throw new Error("google.script.run not available. Deploy this via Google Apps Script.");
        }

        google.script.run
            .withSuccessHandler(renderWatchList)
            .withFailureHandler(function (err) {
                watchListLoading = false;
                watchListLoaded = false;
                loading.classList.add("hidden");
                showWatchListEmpty("Error loading watch list: " + (err && err.message ? err.message : String(err)));
            })
            .getRiskListData();
    } catch (e) {
        watchListLoading = false;
        watchListLoaded = false;
        loading.classList.add("hidden");
        showWatchListEmpty(e.message);
    }
}

function renderWatchList(data) {
    watchListLoading = false;
    document.getElementById("watchListLoadingState").classList.add("hidden");

    if (!data || data.error) {
        watchListLoaded = true;
        watchListRows = [];
        watchListView = "global";
        personalWatchListKeys = {};
        canMaintainPersonalWatchList = isRuntimeFeatureEnabled("personalWatchLists") &&
            !!(currentAccess && currentAccess.canMaintainPersonalWatchList);
        personalWatchListStateLoaded = false;
        watchListUpdatedBaseText = "Not loaded.";
        watchListBackendScope = "global";
        document.getElementById("watchViewSwitcher").classList.add("hidden");
        document.getElementById("watchPersonalHeader").classList.add("hidden");
        var watchError = data && data.error ? data.error : "Watch List data was unavailable.";
        document.getElementById("watchListUpdated").innerText = watchError;
        showWatchListEmpty(watchError);
        return;
    }

    watchListRows = data.rows || [];
    canMaintainPersonalWatchList = isRuntimeFeatureEnabled("personalWatchLists") &&
        data.canMaintainPersonalWatchList === true;
    personalWatchListKeys = {};
    var personalKeys = data.personalStudentKeys || [];
    for (var k = 0; k < personalKeys.length; k++) personalWatchListKeys[personalKeys[k]] = true;
    if (!watchListLoaded && personalKeys.length > 0) watchListView = "personal";
    watchListLoaded = true;
    personalWatchListStateLoaded = true;
    for (var r = 0; r < watchListRows.length; r++) {
        watchListRows[r].isOnPersonalWatchList = personalWatchListKeys[watchListRows[r].personalStudentKey] === true;
    }
    updatePersonalWatchListRanks();
    if (!canMaintainPersonalWatchList) watchListView = "global";
    document.getElementById("watchViewSwitcher").classList.toggle("hidden", !canMaintainPersonalWatchList);
    document.getElementById("watchPersonalHeader").classList.toggle("hidden", !canMaintainPersonalWatchList);
    updateWatchListViewButtons();
    document.getElementById("watchRefreshButton").innerHTML = '<span class="material-symbols-outlined text-[18px]">refresh</span>Refresh';
    var updatedText = data.snapshotDate ? "Snapshot: " + data.snapshotDate : "Snapshot loaded";
    if (data.termName) {
        updatedText += " - " + data.termName;
    }
    if (data.termPhase === "post-term") {
        updatedText += " - Post-term";
    }
    if (data.lastUpdated) {
        updatedText += " - Updated " + new Date(data.lastUpdated).toLocaleString();
    }
    watchListUpdatedBaseText = updatedText;
    watchListBackendScope = data.viewScope === "assigned" ? "assigned" : "global";
    updateWatchListStatus();
    populateWatchCourseFilter();
    renderFilteredWatchList();
    updateCurrentStudentWatchListButton();
}

function setWatchListView(view) {
    if (view === "personal" && !canMaintainPersonalWatchList) return;
    watchListView = view === "personal" ? "personal" : "global";
    updateWatchListViewButtons();
    updateWatchListStatus();
    renderFilteredWatchList();
}

function updateWatchListStatus() {
    var scopeLabel = "Global Watch List";
    var studentCount = 0;
    for (var rowIndex = 0; rowIndex < watchListRows.length; rowIndex++) {
        if (watchListRows[rowIndex].isPersonalOnly !== true) studentCount++;
    }
    if (watchListView === "personal") {
        scopeLabel = "My Watchlist";
        studentCount = 0;
        for (var i = 0; i < watchListRows.length; i++) {
            if (watchListRows[i].isOnPersonalWatchList) studentCount++;
        }
    } else if (watchListBackendScope === "assigned") {
        scopeLabel = "Assigned students";
    }
    document.getElementById("watchListUpdated").innerText = watchListUpdatedBaseText + " - " + scopeLabel + " - " + studentCount + (studentCount === 1 ? " student" : " students");
}

function updateWatchListViewButtons() {
    var globalButton = document.getElementById("watchGlobalViewButton");
    var personalButton = document.getElementById("watchPersonalViewButton");
    var personalActive = watchListView === "personal";
    globalButton.innerText = watchListBackendScope === "assigned" ? "Assigned" : "Global";
    globalButton.classList.toggle("bg-primary", !personalActive);
    globalButton.classList.toggle("text-white", !personalActive);
    globalButton.classList.toggle("text-secondary", personalActive);
    personalButton.classList.toggle("bg-primary", personalActive);
    personalButton.classList.toggle("text-white", personalActive);
    personalButton.classList.toggle("text-secondary", !personalActive);
}

function populateWatchCourseFilter() {
    var select = document.getElementById("watchCourseFilter");
    var selected = select.value || "all";
    var names = {};
    for (var i = 0; i < watchListRows.length; i++) {
        var courses = watchListRows[i].coursesAtRisk || [];
        for (var c = 0; c < courses.length; c++) {
            if (courses[c] && courses[c].courseName) names[courses[c].courseName] = true;
        }
    }
    var sorted = Object.keys(names).sort();
    select.innerHTML = '<option value="all">All Courses</option>';
    for (var n = 0; n < sorted.length; n++) {
        var option = document.createElement("option");
        option.value = sorted[n];
        option.innerText = sorted[n];
        select.appendChild(option);
    }
    select.value = names[selected] ? selected : "all";
}

function toggleWatchAdvancedFilters(forceOpen) {
    var panel = document.getElementById("watchAdvancedFilters");
    var button = document.getElementById("watchMoreFiltersButton");
    var icon = document.getElementById("watchMoreFiltersIcon");
    var shouldOpen = typeof forceOpen === "boolean"
        ? forceOpen
        : panel.classList.contains("hidden");
    panel.classList.toggle("hidden", !shouldOpen);
    button.setAttribute("aria-expanded", shouldOpen ? "true" : "false");
    icon.innerText = shouldOpen ? "expand_less" : "expand_more";
}

function updateWatchFilterControls() {
    var advancedFilterCount = 0;
    if (document.getElementById("watchSignalFilter").value !== "all") advancedFilterCount++;
    if (isRuntimeFeatureEnabled("studentPatterns") && document.getElementById("watchPatternFilter").value !== "all") advancedFilterCount++;
    if (isRuntimeFeatureEnabled("interventions") && document.getElementById("watchStatusFilter").value !== "all") advancedFilterCount++;
    if (document.getElementById("watchCourseFilter").value !== "all") advancedFilterCount++;

    var badge = document.getElementById("watchFilterCount");
    badge.innerText = String(advancedFilterCount);
    badge.classList.toggle("hidden", advancedFilterCount === 0);
}

function resetWatchListFilters() {
    document.getElementById("watchSearchInput").value = "";
    document.getElementById("watchRiskFilter").value = "all";
    document.getElementById("watchSignalFilter").value = "all";
    document.getElementById("watchPatternFilter").value = "all";
    document.getElementById("watchStatusFilter").value = "all";
    document.getElementById("watchCourseFilter").value = "all";
    updateWatchFilterControls();
    toggleWatchAdvancedFilters(false);
    renderFilteredWatchList();
}

function renderFilteredWatchList() {
    updateWatchFilterControls();
    var query = document.getElementById("watchSearchInput").value.trim().toLowerCase();
    var riskFilter = document.getElementById("watchRiskFilter").value;
    var sortMode = document.getElementById("watchSortSelect").value;
    var signalFilter = document.getElementById("watchSignalFilter").value;
    var patternFilter = isRuntimeFeatureEnabled("studentPatterns")
        ? document.getElementById("watchPatternFilter").value
        : "all";
    var statusFilter = isRuntimeFeatureEnabled("interventions")
        ? document.getElementById("watchStatusFilter").value
        : "all";
    var courseFilter = document.getElementById("watchCourseFilter").value;
    var filtered = [];

    for (var i = 0; i < watchListRows.length; i++) {
        var row = watchListRows[i];
        if (watchListView === "personal" && !row.isOnPersonalWatchList) continue;
        if (watchListView !== "personal" && row.isPersonalOnly === true) continue;
        var haystack = ((row.studentName || "") + " " + (row.iNumber || "") + " " + (row.canvasId || "") + " " +
            (row.studentPattern && row.studentPattern.label ? row.studentPattern.label : "")).toLowerCase();
        if (query && haystack.indexOf(query) === -1) continue;
        if (riskFilter !== "all" && getNormalizedRiskLevel(row.riskLevel) !== riskFilter) continue;
        var metrics = row.metrics || {};
        if (signalFilter === "inactive" && !(metrics.daysSinceLastActivity >= 7)) continue;
        if (signalFilter === "grade_drop" && !(metrics.averageGradeDrop7Day > 0)) continue;
        if (signalFilter === "missing" && !(metrics.missingCount > 0)) continue;
        if (signalFilter === "active_struggling" && !metrics.strugglingWhileActive && !metrics.activeWithMissingWork) continue;
        if (patternFilter !== "all" && (!row.studentPattern || row.studentPattern.key !== patternFilter)) continue;
        var interventionStatus = row.intervention && row.intervention.status ? String(row.intervention.status).toLowerCase() : "new";
        if (statusFilter !== "all" && interventionStatus !== statusFilter) continue;
        if (courseFilter !== "all") {
            var matchesCourse = false;
            var courses = row.coursesAtRisk || [];
            for (var c = 0; c < courses.length; c++) {
                if (courses[c] && courses[c].courseName === courseFilter) { matchesCourse = true; break; }
            }
            if (!matchesCourse) continue;
        }
        filtered.push(row);
    }

    filtered.sort(function (a, b) {
        if (sortMode === "name") return String(a.studentName).localeCompare(String(b.studentName));
        if (sortMode === "trend") return Math.abs(b.trend7Day || 0) - Math.abs(a.trend7Day || 0);
        return compareWatchListRiskRows(a, b);
    });

    var body = document.getElementById("watchListRows");
    body.innerHTML = "";

    if (filtered.length === 0) {
        var emptyMessage = watchListRows.length === 0
            ? (watchListBackendScope === "assigned"
                ? "You have no active student assignments. Search for a student and select Add to My Watchlist to build your personal list."
                : "No watch list data available.")
            : (watchListView === "personal" ? "Your personal Watch List is empty or has no students matching these filters." : "No students match the current filters.");
        showWatchListEmpty(emptyMessage);
        return;
    }

    document.getElementById("watchListEmpty").classList.add("hidden");
    for (var r = 0; r < filtered.length; r++) {
        body.appendChild(buildWatchListRow(filtered[r]));
    }
}

function compareWatchListRiskRows(a, b) {
    var aPriority = Number(a && a.riskPriorityScore);
    var bPriority = Number(b && b.riskPriorityScore);
    if (!isFinite(aPriority)) aPriority = Number(a && a.riskScore) || 0;
    if (!isFinite(bPriority)) bPriority = Number(b && b.riskScore) || 0;
    if (bPriority !== aPriority) return bPriority - aPriority;

    var aMetrics = a && a.metrics ? a.metrics : {};
    var bMetrics = b && b.metrics ? b.metrics : {};
    var aMissing = Number(aMetrics.missingCount) || 0;
    var bMissing = Number(bMetrics.missingCount) || 0;
    if (bMissing !== aMissing) return bMissing - aMissing;

    var aWorst = Number(aMetrics.worstGrade);
    var bWorst = Number(bMetrics.worstGrade);
    var aHasWorst = aMetrics.worstGrade !== null && aMetrics.worstGrade !== "" &&
        typeof aMetrics.worstGrade !== "undefined" && isFinite(aWorst);
    var bHasWorst = bMetrics.worstGrade !== null && bMetrics.worstGrade !== "" &&
        typeof bMetrics.worstGrade !== "undefined" && isFinite(bWorst);
    if (aHasWorst !== bHasWorst) return aHasWorst ? -1 : 1;
    if (aHasWorst && aWorst !== bWorst) return aWorst - bWorst;

    var aDrop = Number(aMetrics.averageGradeDrop7Day) || 0;
    var bDrop = Number(bMetrics.averageGradeDrop7Day) || 0;
    if (bDrop !== aDrop) return bDrop - aDrop;
    return String(a && a.studentName || "").localeCompare(String(b && b.studentName || ""));
}

function updatePersonalWatchListRanks() {
    var personalRows = [];
    for (var r = 0; r < watchListRows.length; r++) {
        watchListRows[r].personalRiskRank = null;
        watchListRows[r].personalRiskPercentile = null;
        if (watchListRows[r].isOnPersonalWatchList) personalRows.push(watchListRows[r]);
    }
    personalRows.sort(compareWatchListRiskRows);

    var availableTotal = 0;
    for (var t = 0; t < personalRows.length; t++) {
        var candidate = personalRows[t];
        if (!(candidate.riskDataAvailable === false || candidate.riskLevel === "unavailable" || candidate.riskScore === null)) {
            availableTotal++;
        }
    }

    var previousPriorityScore = null;
    var rank = 0;
    for (var i = 0; i < personalRows.length; i++) {
        var row = personalRows[i];
        if (row.riskDataAvailable === false || row.riskLevel === "unavailable" || row.riskScore === null) continue;
        var priorityScore = Number(row.riskPriorityScore);
        if (!isFinite(priorityScore)) priorityScore = Number(row.riskScore) || 0;
        if (previousPriorityScore === null || priorityScore !== previousPriorityScore) {
            rank = i + 1;
            previousPriorityScore = priorityScore;
        }
        row.personalRiskRank = rank;
        row.personalRiskPercentile = availableTotal <= 1
            ? 100
            : Math.round(100 - ((rank - 1) * 100 / (availableTotal - 1)));
    }
}

function getCurrentStudentPersonalWatchKey() {
    var value = String(currentStudentId || "").trim();
    if (/^\d{8}$/.test(value)) value = "0" + value;
    if (/^\d{9}$/.test(value)) return "i:" + value;
    var canvasId = currentCanvasData && currentCanvasData.canvasUserId
        ? String(currentCanvasData.canvasUserId).trim()
        : value;
    return canvasId ? "c:" + canvasId : "";
}

function loadPersonalWatchListStateForCurrentStudent() {
    var button = document.getElementById("studentWatchListButton");
    if (!currentStudentId || !currentCanvasData || !isRuntimeFeatureEnabled("personalWatchLists") ||
        !canMaintainPersonalWatchList) {
        button.classList.add("hidden");
        return;
    }

    button.classList.remove("hidden");
    if (personalWatchListStateLoaded) {
        updateCurrentStudentWatchListButton();
        return;
    }
    if (personalWatchListStateLoading) return;

    personalWatchListStateLoading = true;
    button.disabled = true;
    document.getElementById("studentWatchListIcon").innerText = "progress_activity";
    document.getElementById("studentWatchListIcon").classList.add("animate-spin");
    document.getElementById("studentWatchListLabel").innerText = "Loading Watchlist...";
    var requestedStudentId = currentStudentId;
    google.script.run
        .withSuccessHandler(function (result) {
            personalWatchListStateLoading = false;
            if (requestedStudentId !== currentStudentId) return;
            canMaintainPersonalWatchList = !!(result && result.canMaintainPersonalWatchList);
            personalWatchListKeys = {};
            var keys = result && result.personalStudentKeys ? result.personalStudentKeys : [];
            for (var i = 0; i < keys.length; i++) personalWatchListKeys[keys[i]] = true;
            personalWatchListStateLoaded = true;
            updateCurrentStudentWatchListButton();
        })
        .withFailureHandler(function (err) {
            personalWatchListStateLoading = false;
            if (requestedStudentId !== currentStudentId) return;
            button.classList.add("hidden");
            showError("Personal Watchlist status could not be loaded: " + (err && err.message ? err.message : String(err)));
        })
        .getPersonalWatchListState();
}

function updateCurrentStudentWatchListButton() {
    var button = document.getElementById("studentWatchListButton");
    var key = getCurrentStudentPersonalWatchKey();
    if (!key || !currentCanvasData || !canMaintainPersonalWatchList) {
        button.classList.add("hidden");
        return;
    }

    var included = personalWatchListKeys[key] === true;
    var demoToggle = isFictionalRolePreviewActive() && currentCanvasData.isFakeStudent === true;
    var disabledForImpersonation = isImpersonationReadOnly() && !demoToggle;
    button.classList.remove("hidden");
    button.classList.remove("opacity-60");
    button.disabled = disabledForImpersonation;
    button.classList.toggle("opacity-50", disabledForImpersonation);
    button.classList.toggle("cursor-not-allowed", disabledForImpersonation);
    button.classList.toggle("text-red-700", included);
    button.classList.toggle("dark:text-red-300", included);
    button.classList.toggle("text-primary", !included);
    document.getElementById("studentWatchListIcon").classList.remove("animate-spin");
    document.getElementById("studentWatchListIcon").innerText = included ? "bookmark_remove" : "bookmark_add";
    document.getElementById("studentWatchListLabel").innerText = included
        ? "Remove from My Watchlist"
        : "Add to My Watchlist";
    if (disabledForImpersonation) {
        button.title = "Exit Presentation mode before changing a real Watchlist.";
    } else if (demoToggle) {
        button.title = "Demo only. This Watchlist change resets when the role preview ends.";
    } else {
        button.title = included
            ? "Remove this student from your personal Watchlist"
            : "Add this student to your personal Watchlist";
    }
}

function toggleCurrentStudentWatchListMembership() {
    if (!currentStudentId || !currentCanvasData || !canMaintainPersonalWatchList) return;
    var key = getCurrentStudentPersonalWatchKey();
    if (!key) return;
    updatePersonalWatchListMembership({
        iNumber: currentStudentId,
        canvasId: currentCanvasData.canvasUserId || "",
        studentName: currentCanvasData.studentName || "",
        personalStudentKey: key,
        isOnPersonalWatchList: personalWatchListKeys[key] === true,
        isFakeStudent: currentCanvasData.isFakeStudent === true
    }, personalWatchListKeys[key] !== true, document.getElementById("studentWatchListButton"));
}

function buildWatchListRow(row) {
    var tr = document.createElement("tr");
    tr.className = "hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors";
    tr.onclick = function () {
        openWatchListStudent(row);
    };

    var riskUnavailable = row.riskDataAvailable === false || row.riskLevel === "unavailable" || row.riskScore === null || typeof row.riskScore === "undefined";
    var riskScore = riskUnavailable ? 0 : (row.riskScore || 1);
    var riskLevel = riskUnavailable ? "unavailable" : getNormalizedRiskLevel(row.riskLevel);
    var riskColors = getRiskColors(riskLevel);
    var riskLabel = row.riskLabel || getRiskLabel(riskLevel);
    var isPersonalView = watchListView === "personal";
    var displayedRank = isPersonalView ? row.personalRiskRank : row.riskRank;
    var displayedPercentile = isPersonalView ? row.personalRiskPercentile : row.riskPercentile;
    var priorityText = getPriorityText(displayedRank, displayedPercentile, isPersonalView ? "My Watchlist" : "Global Watch List");
    var trend = riskUnavailable ? null : (row.trend7Day || 0);
    var trendInfo = getTrendInfo(trend);
    var trendIcon = trendInfo.icon;
    var trendClass = trendInfo.cssClass;
    var trendText = trendInfo.label;
    var reasons = row.summaryReasons && row.summaryReasons.length > 0 ? row.summaryReasons : ["No major risk signals"];

    var html = "";
    html += '<td class="px-4 py-3 align-top">';
    html += '<div class="font-bold text-gray-900 dark:text-white">' + escapeHtml(row.studentName) + '</div>';
    html += '<div class="text-xs text-secondary">I-Number: ' + escapeHtml(row.iNumber || "N/A") + '</div>';
    if (row.isPersonaSample) html += '<div class="mt-1 text-[10px] font-black uppercase tracking-wide text-primary">Fictional example</div>';
    html += '</td>';
    html += '<td class="px-4 py-3 align-top">';
    html += '<div class="flex items-center gap-3">';
    html += '<div class="h-3 flex-1 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden min-w-[160px]">';
    html += '<div class="h-full rounded-full" style="width: ' + (riskUnavailable ? 100 : Math.min(100, Math.max(1, riskScore))) + '%; background: ' + riskColors.bar + ';"></div>';
    html += '</div>';
    html += '<span class="font-black text-gray-900 dark:text-white w-8 text-right">' + (riskUnavailable ? "N/A" : riskScore) + '</span>';
    html += '<span class="px-2 py-1 rounded-full text-[10px] font-bold uppercase whitespace-nowrap ' + riskColors.badge + '">' + escapeHtml(riskLabel) + '</span>';
    html += '</div>';
    if (priorityText) {
        html += '<div class="mt-1 text-[11px] text-secondary">' + escapeHtml(priorityText) + '</div>';
    }
    html += '</td>';
    html += '<td class="px-4 py-3 align-top">';
    html += '<div class="inline-flex items-center gap-1 font-bold whitespace-nowrap ' + trendClass + '">';
    html += '<span class="material-symbols-outlined text-[16px]">' + trendIcon + '</span>';
    html += riskUnavailable ? "N/A" : ((trend > 0 ? "+" : "") + trend);
    html += '</div>';
    html += '<div class="text-[11px] text-secondary">' + escapeHtml(trendText) + '</div>';
    html += '</td>';
    if (isRuntimeFeatureEnabled("studentPatterns")) {
        var studentPattern = row.studentPattern;
        html += '<td class="px-4 py-3 align-top min-w-[210px]">';
        if (studentPattern) {
            html += buildStudentPatternBadgeHtml(studentPattern);
            html += '<div class="text-[11px] text-secondary mt-2">' + escapeHtml(studentPattern.coachingApproach || "Review the current evidence.") + '</div>';
        }
        html += '</td>';
    }
    html += '<td class="px-4 py-3 align-top">';
    html += '<div class="flex flex-wrap gap-1.5">';
    for (var i = 0; i < reasons.length; i++) {
        var reasonColors = getReasonTagColors(reasons[i]);
        html += '<span class="px-2 py-1 rounded text-xs font-medium ' + reasonColors + '">' + escapeHtml(reasons[i]) + '</span>';
    }
    html += '</div>';
    html += '</td>';
    html += '<td class="px-4 py-3 align-top min-w-[220px]">';
    html += '<div class="text-sm font-medium text-gray-800 dark:text-gray-200">' + escapeHtml(row.suggestedAction || "Review current risk reasons.") + '</div>';
    html += '</td>';
    if (isRuntimeFeatureEnabled("interventions")) {
        var intervention = row.intervention || {};
        html += '<td class="px-4 py-3 align-top min-w-[170px]">';
        html += '<span class="px-2 py-1 rounded-full text-[10px] font-black uppercase ' + getInterventionStatusClass(intervention.status || "New") + '">' + escapeHtml(intervention.status || "New") + '</span>';
        html += '<div class="text-[11px] text-secondary mt-2">' + (intervention.timestamp ? 'Last contact ' + escapeHtml(formatDisplayDate(intervention.timestamp)) : 'No contact recorded') + '</div>';
        if (intervention.coachEmail) html += '<div class="text-[11px] text-secondary mt-1">' + escapeHtml(intervention.coachEmail) + '</div>';
        if (intervention.followUpDate) html += '<div class="text-[11px] font-bold text-primary mt-1">Follow up ' + escapeHtml(intervention.followUpDate) + '</div>';
        html += '</td>';
    }
    if (canMaintainPersonalWatchList) {
        var demoWatchToggle = isFictionalRolePreviewActive() && row.isFakeStudent === true;
        var personalToggleDisabled = isImpersonationReadOnly() && !demoWatchToggle;
        var personalDisabledAttrs = personalToggleDisabled
            ? ' disabled title="Exit Presentation mode before changing a real Watch List."'
            : (demoWatchToggle ? ' title="Demo only. This Watchlist change resets when the role preview ends."' : '');
        var personalDisabledClasses = personalToggleDisabled ? ' opacity-50 cursor-not-allowed' : '';
        html += '<td class="px-4 py-3 align-top"><button type="button" data-personal-watch-toggle class="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-border-light dark:border-border-dark text-xs font-bold ' +
            (row.isOnPersonalWatchList ? 'text-red-700 dark:text-red-300' : 'text-primary') + personalDisabledClasses + '"' + personalDisabledAttrs + '><span class="material-symbols-outlined text-[16px]">' +
            (row.isOnPersonalWatchList ? 'bookmark_remove' : 'bookmark_add') + '</span>' +
            (row.isOnPersonalWatchList ? 'Remove' : 'Add') + '</button></td>';
    }

    tr.innerHTML = html;
    var personalButton = tr.querySelector("[data-personal-watch-toggle]");
    if (personalButton) {
        personalButton.addEventListener("click", function (event) {
            event.stopPropagation();
            updatePersonalWatchListMembership(row, !row.isOnPersonalWatchList, personalButton);
        });
    }
    return tr;
}

function updatePersonalWatchListMembership(row, included, button) {
    if (!isRuntimeFeatureEnabled("personalWatchLists")) return;
    if (isImpersonationReadOnly()) {
        if (!isFictionalRolePreviewActive() || !row || row.isFakeStudent !== true) {
            showError("Exit Presentation mode before changing a real Watch List.");
            return;
        }
        row.isOnPersonalWatchList = included === true;
        if (row.isOnPersonalWatchList) personalWatchListKeys[row.personalStudentKey] = true;
        else delete personalWatchListKeys[row.personalStudentKey];
        personalWatchListStateLoaded = true;
        updatePersonalWatchListRanks();
        updateWatchListStatus();
        renderFilteredWatchList();
        updateCurrentStudentWatchListButton();
        hideError();
        return;
    }
    if (!row || !canMaintainPersonalWatchList) return;
    button.disabled = true;
    button.classList.add("opacity-60");
    google.script.run
        .withSuccessHandler(function (result) {
            var keys = result && result.personalStudentKeys ? result.personalStudentKeys : [];
            personalWatchListKeys = {};
            for (var i = 0; i < keys.length; i++) personalWatchListKeys[keys[i]] = true;
            if (included) watchListView = "personal";
            else if (keys.length === 0) watchListView = "global";
            if (included) watchListLoaded = false;
            personalWatchListStateLoaded = true;
            for (var r = 0; r < watchListRows.length; r++) {
                watchListRows[r].isOnPersonalWatchList = personalWatchListKeys[watchListRows[r].personalStudentKey] === true;
            }
            updatePersonalWatchListRanks();
            updateWatchListViewButtons();
            updateWatchListStatus();
            renderFilteredWatchList();
            updateCurrentStudentWatchListButton();
            if (included && document.getElementById("tabWatch").classList.contains("active")) {
                loadWatchList();
            }
        })
        .withFailureHandler(function (err) {
            button.disabled = false;
            button.classList.remove("opacity-60");
            updateCurrentStudentWatchListButton();
            showError("Personal Watch List update failed: " + (err && err.message ? err.message : String(err)));
        })
        .setPersonalWatchListMembership(row.iNumber || row.canvasId, included === true, getCurrentUserWriteContext());
}

function getRiskColors(level) {
    if (level === "unavailable") {
        return {
            bar: "repeating-linear-gradient(90deg, #9ca3af 0, #9ca3af 8px, #d1d5db 8px, #d1d5db 16px)",
            badge: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 ring-1 ring-gray-300 dark:ring-gray-600"
        };
    }
    if (level === "critical") {
        return {
            bar: "linear-gradient(90deg, #b91c1c, #ef4444, #dc2626)",
            badge: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200 ring-1 ring-red-300 dark:ring-red-700"
        };
    }
    if (level === "high") {
        return {
            bar: "linear-gradient(90deg, #c2410c, #fb923c, #f97316)",
            badge: "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-200 ring-1 ring-orange-300 dark:ring-orange-700"
        };
    }
    if (level === "concern") {
        return {
            bar: "linear-gradient(90deg, #a16207, #facc15, #eab308)",
            badge: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200 ring-1 ring-amber-300 dark:ring-amber-700"
        };
    }
    if (level === "monitor") {
        return {
            bar: "linear-gradient(90deg, #1d4ed8, #60a5fa, #3b82f6)",
            badge: "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-200 ring-1 ring-sky-300 dark:ring-sky-700"
        };
    }
    return {
        bar: "linear-gradient(90deg, #15803d, #4ade80, #22c55e)",
        badge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200 ring-1 ring-emerald-300 dark:ring-emerald-700"
    };
}

function getNormalizedRiskLevel(level) {
    if (level === "low") return "healthy";
    if (level === "medium") return "concern";
    if (level === "high") return "high";
    if (level === "critical" || level === "concern" || level === "monitor" || level === "healthy" || level === "unavailable") return level;
    return "healthy";
}

function getRiskLabel(level) {
    if (level === "unavailable") return "Unavailable";
    if (level === "critical") return "Critical";
    if (level === "high") return "High Risk";
    if (level === "concern") return "Concern";
    if (level === "monitor") return "Monitor";
    return "Healthy";
}

function getPriorityText(rank, percentile, scopeLabel) {
    if (!rank && percentile !== 0) return "";
    var p = parseInt(percentile, 10);
    var groupText = "";
    if (!isNaN(p)) {
        if (p >= 95) groupText = "top priority group";
        else if (p >= 80) groupText = "higher priority group";
        else if (p >= 55) groupText = "middle priority group";
        else groupText = "lower priority group";
    }
    return (scopeLabel || "Watch List") + " position: " + (rank ? "#" + rank : groupText);
}

function getTrendInfo(trend) {
    if (trend === null || typeof trend === "undefined") return { icon: "help", cssClass: "text-gray-500 dark:text-gray-400", label: "Unavailable" };
    var t = parseFloat(trend) || 0;
    if (t >= 8) return { icon: "arrow_upward",   cssClass: "text-red-700 dark:text-red-400",     label: "Worsening" };
    if (t >= 3) return { icon: "trending_up",    cssClass: "text-orange-600 dark:text-orange-400", label: "Rising" };
    if (t <= -8) return { icon: "arrow_downward", cssClass: "text-emerald-700 dark:text-emerald-400", label: "Improving" };
    if (t <= -3) return { icon: "trending_down",  cssClass: "text-teal-600 dark:text-teal-400",   label: "Easing" };
    return              { icon: "remove",         cssClass: "text-slate-400 dark:text-slate-500", label: "Steady" };
}

function getReasonTagColors(reason) {
    var r = String(reason).toLowerCase();
    if (r.indexOf("missing") !== -1)
        return "bg-red-50 text-red-700 ring-1 ring-red-200 dark:bg-red-900/30 dark:text-red-300 dark:ring-red-800";
    if (r.indexOf("late") !== -1)
        return "bg-orange-50 text-orange-700 ring-1 ring-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:ring-orange-800";
    if (r.indexOf("grade") !== -1 || r.indexOf("lowest") !== -1 || r.indexOf("average") !== -1 || r.indexOf("down") !== -1)
        return "bg-blue-50 text-blue-700 ring-1 ring-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:ring-blue-800";
    if (r.indexOf("incomplete") !== -1 || r.indexOf("data") !== -1)
        return "bg-purple-50 text-purple-700 ring-1 ring-purple-200 dark:bg-purple-900/30 dark:text-purple-300 dark:ring-purple-800";
    if (r.indexOf("no major") !== -1 || r.indexOf("no risk") !== -1)
        return "bg-teal-50 text-teal-700 ring-1 ring-teal-200 dark:bg-teal-900/30 dark:text-teal-300 dark:ring-teal-800";
    return "bg-gray-100 text-gray-700 ring-1 ring-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:ring-gray-600";
}

function showWatchListEmpty(message) {
    document.getElementById("watchListRows").innerHTML = "";
    var empty = document.getElementById("watchListEmpty");
    empty.innerText = message;
    empty.classList.remove("hidden");
}

function openWatchListStudent(row) {
    if (!row || !row.iNumber) return;
    if (row.isPersonaSample && !row.isFakeStudent) {
        showError("This is fictional role-preview data, so it cannot open a real student record.");
        return;
    }
    pendingWatchContext = row;
    document.getElementById("searchInput").value = row.iNumber;
    searchStudent("dashboard");
}

function loadManagerOverview(forceRefresh) {
    if (!isRuntimeFeatureEnabled("adminPanel") || !canViewManagerPages) return;
    if (managerOverviewLoaded && !forceRefresh) {
        renderFilteredManagerOverview();
        return;
    }
    if (managerOverviewLoading) return;

    managerOverviewLoading = true;
    var loading = document.getElementById("managerLoadingState");
    loading.classList.remove("hidden");
    loading.classList.add("flex");
    document.getElementById("managerEmpty").classList.add("hidden");
    document.getElementById("managerRows").innerHTML = "";
    document.getElementById("managerStatusText").innerText = "Loading coach workload and follow-up activity...";

    try {
        if (typeof google === "undefined" || !google.script || !google.script.run) {
            throw new Error("google.script.run not available. Deploy this via Google Apps Script.");
        }
        google.script.run
            .withSuccessHandler(renderManagerOverview)
            .withFailureHandler(function (err) {
                managerOverviewLoading = false;
                managerOverviewLoaded = false;
                loading.classList.add("hidden");
                loading.classList.remove("flex");
                showManagerOverviewEmpty("Could not load Manager Overview: " +
                    (err && err.message ? err.message : String(err)));
            })
            .getManagerOverviewData();
    } catch (e) {
        managerOverviewLoading = false;
        managerOverviewLoaded = false;
        loading.classList.add("hidden");
        loading.classList.remove("flex");
        showManagerOverviewEmpty(e.message);
    }
}

function renderManagerOverview(data) {
    var loading = document.getElementById("managerLoadingState");
    loading.classList.add("hidden");
    loading.classList.remove("flex");
    managerOverviewLoading = false;
    if (!data || data.error) {
        managerOverviewRows = [];
        managerOverviewLoaded = false;
        showManagerOverviewEmpty(data && data.error ? data.error : "Manager Overview data was unavailable.");
        return;
    }

    managerOverviewRows = data.rows || [];
    managerOverviewLoaded = true;
    var summary = data.summary || {};
    document.getElementById("managerSummaryActive").innerText = Number(summary.activeCoaches) || 0;
    document.getElementById("managerSummaryInactive").innerText = (Number(summary.inactiveCoaches) || 0) + " inactive";
    document.getElementById("managerSummaryAssignments").innerText = Number(summary.assignedStudents) || 0;
    document.getElementById("managerSummaryInteractions").innerText = Number(summary.recentInteractions) || 0;
    document.getElementById("managerSummaryFollowups").innerText = Number(summary.openFollowUps) || 0;
    document.getElementById("managerSummaryOverdue").innerText = Number(summary.overdueFollowUps) || 0;
    var status = data.isPersonaSample ? "Fictional role preview" : "Coach workload and follow-up activity";
    if (data.generatedAt) status += " - Updated " + new Date(data.generatedAt).toLocaleString();
    document.getElementById("managerStatusText").innerText = status + ". Counts are context, not performance ratings.";
    renderFilteredManagerOverview();
}

function renderFilteredManagerOverview() {
    var query = document.getElementById("managerSearchInput").value.trim().toLowerCase();
    var filtered = [];
    for (var i = 0; i < managerOverviewRows.length; i++) {
        var row = managerOverviewRows[i] || {};
        var haystack = ((row.name || "") + " " + (row.email || "")).toLowerCase();
        if (!query || haystack.indexOf(query) !== -1) filtered.push(row);
    }

    var body = document.getElementById("managerRows");
    body.innerHTML = "";
    if (filtered.length === 0) {
        showManagerOverviewEmpty(managerOverviewRows.length === 0
            ? "No Coach accounts are available."
            : "No coaches match the current search.");
        return;
    }

    document.getElementById("managerEmpty").classList.add("hidden");
    for (var r = 0; r < filtered.length; r++) {
        var coach = filtered[r] || {};
        var tr = document.createElement("tr");
        var statusClass = coach.active
            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
            : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300";
        var followUpText = String(Number(coach.openFollowUpCount) || 0);
        if (Number(coach.overdueFollowUpCount) > 0) followUpText += " (" + Number(coach.overdueFollowUpCount) + " overdue)";
        tr.innerHTML =
            '<td class="px-4 py-3"><div class="font-bold text-gray-900 dark:text-white">' + escapeHtml(coach.name || "Name unavailable") + '</div>' +
            '<div class="text-xs text-secondary">' + escapeHtml(coach.email || "") + '</div></td>' +
            '<td class="px-4 py-3"><span class="px-2 py-1 rounded-full text-[10px] font-black uppercase ' + statusClass + '">' +
            (coach.active ? "Active" : "Inactive") + '</span></td>' +
            '<td class="px-4 py-3 font-bold text-gray-900 dark:text-white">' + (Number(coach.assignedStudentCount) || 0) + '</td>' +
            '<td class="px-4 py-3 font-bold text-gray-900 dark:text-white">' + (Number(coach.recentInteractionCount) || 0) + '</td>' +
            '<td class="px-4 py-3 ' + (Number(coach.overdueFollowUpCount) > 0 ? "font-bold text-red-700 dark:text-red-300" : "text-secondary") + '">' +
            escapeHtml(followUpText) + '</td>' +
            '<td class="px-4 py-3 text-secondary">' + (coach.lastActivityAt ? escapeHtml(formatDisplayDate(coach.lastActivityAt)) : "No activity") + '</td>';
        body.appendChild(tr);
    }
}

function showManagerOverviewEmpty(message) {
    document.getElementById("managerRows").innerHTML = "";
    document.getElementById("managerStatusText").innerText = message;
    var empty = document.getElementById("managerEmpty");
    empty.innerText = message;
    empty.classList.remove("hidden");
}

function switchTab(tab) {
    var watchTab = document.getElementById("watchListTabContent");
    var adminTab = document.getElementById("adminTabContent");
    var managerTab = document.getElementById("managerOverviewTabContent");
    var onlineStudentsTab = document.getElementById("onlineStudentsTabContent");
    var dashTab = document.getElementById("dashboardTabContent");
    var histTab = document.getElementById("historyTabContent");
    var onlineTab = document.getElementById("onlineActivityTabContent");
    var engagementTab = document.getElementById("coachingEngagementTabContent");
    var btnWatch = document.getElementById("tabWatch");
    var btnAdmin = document.getElementById("tabAdmin");
    var btnManager = document.getElementById("tabManager");
    var btnOnlineStudents = document.getElementById("tabOnlineStudents");
    var btnDash = document.getElementById("tabDashboard");
    var btnHist = document.getElementById("tabHistory");
    var btnOnline = document.getElementById("tabOnline");
    var btnEngagement = document.getElementById("tabEngagement");

    if (tab === "watch" && !canViewWatchList) {
        applyWatchListAccess({ allowed: false });
        return;
    }
    if ((tab === "manager" || tab === "onlineStudents") && !canViewManagerPages) {
        applyManagerPageAccess({ allowed: false });
        return;
    }
    if (tab === "admin" && (!isRuntimeFeatureEnabled("adminPanel") || !canViewAdminPanel)) {
        applyAdminPanelAccess(currentAccess || { allowed: false });
        return;
    }
    if ((tab === "history" || tab === "online") &&
        (!currentCanvasData || currentCanvasData.canViewStudentTrends !== true)) {
        showError("Trend tabs require Watch List permission and a student within your permitted roster scope.");
        tab = "dashboard";
    }
    if (tab === "online" && (!isRuntimeFeatureEnabled("onlineActivity") || !currentCanvasData || !currentCanvasData.hasOnlineCourses)) {
        tab = "dashboard";
    }
    if (tab === "onlineStudents" && !isRuntimeFeatureEnabled("onlineStudents")) tab = "dashboard";
    if (tab === "manager" && !isRuntimeFeatureEnabled("adminPanel")) tab = "dashboard";
    if (tab === "engagement" && (!currentCanvasData || !currentStudentId)) {
        tab = "dashboard";
    }

    watchTab.classList.add("hidden");
    watchTab.classList.remove("flex");
    adminTab.classList.add("hidden");
    adminTab.classList.remove("flex");
    managerTab.classList.add("hidden");
    managerTab.classList.remove("flex");
    onlineStudentsTab.classList.add("hidden");
    onlineStudentsTab.classList.remove("flex");
    dashTab.classList.add("hidden");
    histTab.classList.add("hidden");
    histTab.classList.remove("flex");
    onlineTab.classList.add("hidden");
    onlineTab.classList.remove("flex");
    engagementTab.classList.add("hidden");
    engagementTab.classList.remove("flex");

    btnWatch.classList.remove("active");
    btnAdmin.classList.remove("active");
    btnManager.classList.remove("active");
    btnOnlineStudents.classList.remove("active");
    btnDash.classList.remove("active");
    btnHist.classList.remove("active");
    btnOnline.classList.remove("active");
    btnEngagement.classList.remove("active");

    var isGlobalTab = tab === "watch" || tab === "onlineStudents" || tab === "manager" || tab === "admin";
    document.getElementById("studentSummarySection").classList.toggle("hidden", isGlobalTab || !currentStudentId);

    var activeHelpTopic = "dashboard";
    if (tab === "watch") {
        watchTab.classList.remove("hidden");
        watchTab.classList.add("flex");
        btnWatch.classList.add("active");
        activeHelpTopic = "watch";
        if (!watchListLoaded && !watchListLoading) loadWatchList();
    } else if (tab === "manager") {
        managerTab.classList.remove("hidden");
        managerTab.classList.add("flex");
        btnManager.classList.add("active");
        activeHelpTopic = "manager";
        loadManagerOverview(false);
    } else if (tab === "admin") {
        adminTab.classList.remove("hidden");
        adminTab.classList.add("flex");
        btnAdmin.classList.add("active");
        activeHelpTopic = "admin";
        loadAdminPanel();
    } else if (tab === "onlineStudents") {
        onlineStudentsTab.classList.remove("hidden");
        onlineStudentsTab.classList.add("flex");
        btnOnlineStudents.classList.add("active");
        activeHelpTopic = "onlineStudents";
        loadOnlineStudents(false);
    } else if (tab === "online") {
        onlineTab.classList.remove("hidden");
        onlineTab.classList.add("flex");
        btnOnline.classList.add("active");
        activeHelpTopic = "online";
        loadOnlineActivity(false);
    } else if (tab === "engagement" && isRuntimeFeatureEnabled("coachingEngagement")) {
        engagementTab.classList.remove("hidden");
        engagementTab.classList.add("flex");
        btnEngagement.classList.add("active");
        activeHelpTopic = "engagement";
        loadCoachingEngagement(false);
    } else if (tab === "history") {
        histTab.classList.remove("hidden");
        histTab.classList.add("flex");
        btnHist.classList.add("active");
        activeHelpTopic = "history";
        loadGradeHistory("weekly");
    } else {
        dashTab.classList.remove("hidden");
        btnDash.classList.add("active");
    }
    updatePageHelpTopic(activeHelpTopic);
}

// ═══════════ ADMIN PANEL ═══════════
function loadAdminPanel() {
    if (!canViewAdminPanel) return;
    document.getElementById("adminStatusText").innerText = "Refreshing admin data...";

    try {
        if (typeof google === "undefined" || !google.script || !google.script.run) {
            throw new Error("google.script.run not available. Deploy this via Google Apps Script.");
        }

        google.script.run
            .withSuccessHandler(function (data) {
                applyAppBootstrap(data || {});
            })
            .withFailureHandler(function (err) {
                var msg = err && err.message ? err.message : String(err);
                document.getElementById("adminStatusText").innerText = "Admin data failed to load.";
                showError("Admin Error: " + msg);
            })
            .getAdminPanelBootstrap();
    } catch (e) {
        document.getElementById("adminStatusText").innerText = "Admin data failed to load.";
        showError(e.message);
    }
}

function loadAdminUsers() {
    if (!canViewAdminPanel || !currentAccess || !currentAccess.canManageUsers) return;
    var requestSequence = ++adminUsersRequestSequence;
    setAdminUserSearchStatus("progress_activity", "Refreshing users...", "text-primary");
    google.script.run
        .withSuccessHandler(function (users) {
            if (requestSequence !== adminUsersRequestSequence) return;
            renderAdminUsers(users);
        })
        .withFailureHandler(function (err) {
            if (requestSequence !== adminUsersRequestSequence) return;
            setAdminUserSearchStatus("error", "User refresh failed.", "text-red-700 dark:text-red-300");
            showError("User list failed: " + (err && err.message ? err.message : String(err)));
        })
        .listAdminUsers("");
}

function renderAdminUsers(users) {
    adminAllUsers = Array.isArray(users) ? users : [];
    renderFilteredAdminUsers();
}

function renderFilteredAdminUsers() {
    var input = document.getElementById("adminUserSearch");
    var query = String(input ? input.value : "").trim().toLowerCase();
    var terms = query ? query.split(/\s+/) : [];
    adminUsers = adminAllUsers.filter(function (user) {
        var haystack = String((user && user.name) || "") + " " +
            String((user && user.email) || "") + " " +
            String((user && user.role) || "");
        haystack = haystack.toLowerCase();
        for (var t = 0; t < terms.length; t++) {
            if (haystack.indexOf(terms[t]) === -1) return false;
        }
        return true;
    });

    renderAdminUserRows();
    if (!query) {
        setAdminUserSearchStatus("group", adminAllUsers.length +
            (adminAllUsers.length === 1 ? " user ready." : " users ready."), "text-secondary");
    } else if (adminUsers.length) {
        setAdminUserSearchStatus("check_circle", adminUsers.length +
            (adminUsers.length === 1 ? " match found." : " matches found."),
            "text-green-700 dark:text-green-300");
    } else {
        setAdminUserSearchStatus("search_off", "No users match your search.",
            "text-amber-700 dark:text-amber-300");
    }
}

function setAdminUserSearchStatus(icon, message, colorClass) {
    var status = document.getElementById("adminUserSearchStatus");
    var statusIcon = document.getElementById("adminUserSearchStatusIcon");
    var statusText = document.getElementById("adminUserSearchStatusText");
    if (!status || !statusIcon || !statusText) return;
    status.className = "flex items-center gap-1 pl-7 text-xs " + (colorClass || "text-secondary");
    statusIcon.className = "material-symbols-outlined text-[16px]" +
        (icon === "progress_activity" ? " animate-spin" : "");
    statusIcon.innerText = icon || "group";
    statusText.innerText = message || "";
}

function showAdminActionNotice(message, type) {
    var notice = document.getElementById("adminActionNotice");
    var icon = document.getElementById("adminActionNoticeIcon");
    var text = document.getElementById("adminActionNoticeText");
    if (!notice || !icon || !text) return;

    var isError = type === "error";
    notice.className = "mt-4 flex items-center gap-3 rounded-lg border px-4 py-3 text-sm font-medium " +
        (isError
            ? "border-red-300 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-900/30 dark:text-red-200"
            : "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-200");
    icon.innerText = isError ? "error" : "check_circle";
    text.innerText = message || "";

    if (adminActionNoticeTimer) clearTimeout(adminActionNoticeTimer);
    adminActionNoticeTimer = setTimeout(function () {
        notice.classList.add("hidden");
        notice.classList.remove("flex");
    }, 8000);
}

function renderAdminUserRows() {
    var body = document.getElementById("adminUsersRows");
    if (!adminUsers.length) {
        body.innerHTML = '<tr><td colspan="5" class="px-4 py-6 text-center text-secondary">No matching users.</td></tr>';
        return;
    }

    var html = "";
    for (var i = 0; i < adminUsers.length; i++) {
        var user = adminUsers[i];
        var permissionLabels = [];
        if (user.canViewAllStudents) permissionLabels.push("View all");
        if (user.canManageUsers) permissionLabels.push("Users");
        if (user.canManageAssignments) permissionLabels.push("Assignments");
        if (user.canViewWatchList) permissionLabels.push("Watch List");
        if (user.canChangeRoles) permissionLabels.push("Roles & permissions");
        if (!permissionLabels.length) permissionLabels.push("Assigned only");

        var canEditUser = canCurrentUserChangeRoles() || user.role === "Coach";
        html += '<tr class="hover:bg-gray-50 dark:hover:bg-gray-800/60 ' + (canEditUser ? 'cursor-pointer' : '') + '"' +
            (canEditUser ? ' data-admin-user-index="' + i + '"' : '') + '>';
        html += '<td class="px-4 py-3"><div class="font-semibold text-gray-900 dark:text-white">' + escapeHtml(user.email) + '</div><div class="text-xs text-secondary">' + escapeHtml(user.name || "") + '</div></td>';
        html += '<td class="px-4 py-3">' + escapeHtml(user.role || "") + '</td>';
        html += '<td class="px-4 py-3 text-xs text-secondary">' + escapeHtml(permissionLabels.join(", ")) + '</td>';
        html += '<td class="px-4 py-3">' + (user.active ? '<span class="text-green-700 font-bold">Active</span>' : '<span class="text-red-700 font-bold">Inactive</span>') + '</td>';
        html += '<td class="px-4 py-3"><button type="button" class="inline-flex items-center gap-1 px-3 py-1.5 border border-border-light dark:border-border-dark rounded-md text-xs font-bold ' +
            (canEditUser ? '' : 'opacity-50 cursor-not-allowed') + '"' + (canEditUser ? ' data-admin-user-index="' + i + '"' : ' disabled title="Only Super Admins can edit privileged accounts"') +
            '><span class="material-symbols-outlined text-[16px]">edit</span>Edit</button></td>';
        html += '</tr>';
    }
    body.innerHTML = html;
}

function handleAdminUsersTableClick(event) {
    var target = event.target;
    var row = target && target.closest ? target.closest("[data-admin-user-index]") : null;
    if (!row) return;

    var index = parseInt(row.getAttribute("data-admin-user-index"), 10);
    if (isNaN(index)) return;
    editAdminUser(index);
}

function editAdminUser(index) {
    var user = adminUsers[index];
    if (!user) return;
    var canChangeRoles = canCurrentUserChangeRoles();
    if (!canChangeRoles && user.role !== "Coach") {
        showError("Only Super Admins can edit Access Manager or Super Admin accounts.");
        return;
    }

    selectedAdminUserEmail = user.email || "";
    document.getElementById("adminUserEmail").value = user.email || "";
    document.getElementById("adminUserEmail").readOnly = true;
    document.getElementById("adminUserName").value = user.name || "";
    document.getElementById("adminUserRole").value = user.role || "Coach";
    document.getElementById("adminUserNotes").value = user.notes || "";
    document.getElementById("adminUserActive").checked = user.active !== false;
    document.getElementById("adminCanViewAll").checked = user.canViewAllStudents === true;
    document.getElementById("adminCanManageUsers").checked = user.canManageUsers === true;
    document.getElementById("adminCanManageAssignments").checked = user.canManageAssignments === true;
    document.getElementById("adminCanViewWatchList").checked = user.canViewWatchList === true;
    document.getElementById("adminCanChangeRoles").checked = user.canChangeRoles === true;
    document.getElementById("adminUserFormTitle").innerText = "Edit User";
    document.getElementById("adminSaveUserButtonLabel").innerText = "Save Changes";
    updateAdminRoleDescription();
    setRoleControlsEnabled(canChangeRoles);
    document.getElementById("adminUserFormStatus").innerText = canChangeRoles
        ? "Editing " + (user.email || "selected user") + ". Change the role or permissions, then save."
        : "Editing " + (user.email || "selected user") + ". Only Super Admins can change roles or permissions.";
    openAdminUserForm(canChangeRoles ? "adminUserRole" : "adminUserName");
}

function resetAdminUserForm() {
    selectedAdminUserEmail = "";
    var canChangeRoles = canCurrentUserChangeRoles();
    document.getElementById("adminUserEmail").readOnly = false;
    document.getElementById("adminUserEmail").value = "";
    document.getElementById("adminUserName").value = "";
    document.getElementById("adminUserRole").value = "Coach";
    document.getElementById("adminUserNotes").value = "";
    document.getElementById("adminUserActive").checked = true;
    applyRoleDefaultsToAdminForm();
    document.getElementById("adminUserFormTitle").innerText = "Add User";
    document.getElementById("adminSaveUserButtonLabel").innerText = "Add User";
    setRoleControlsEnabled(canChangeRoles);
    document.getElementById("adminUserFormStatus").innerText = canChangeRoles
        ? "Adding a new app user."
        : "Adding a new Coach. Only Super Admins can create managers or change permissions.";
    openAdminUserForm("adminUserEmail");
}

function canCurrentUserChangeRoles() {
    return !!(currentAccess && currentAccess.canChangeRoles);
}

function setRoleControlsEnabled(enabled) {
    enabled = enabled && !isImpersonationReadOnly();
    var fieldIds = [
        "adminUserRole",
        "adminCanViewAll",
        "adminCanManageUsers",
        "adminCanManageAssignments",
        "adminCanViewWatchList"
    ];
    for (var i = 0; i < fieldIds.length; i++) {
        var field = document.getElementById(fieldIds[i]);
        if (!field) continue;
        field.disabled = !enabled;
        field.classList.toggle("opacity-60", !enabled);
        field.classList.toggle("cursor-not-allowed", !enabled);
    }
}

function openAdminUserForm(focusId) {
    var overlay = document.getElementById("adminUserFormOverlay");
    overlay.classList.remove("hidden");
    overlay.classList.add("flex");
    var focusEl = document.getElementById(focusId || "adminUserEmail");
    if (focusEl) {
        setTimeout(function () { focusEl.focus(); }, 0);
    }
}

function closeAdminUserForm() {
    var overlay = document.getElementById("adminUserFormOverlay");
    overlay.classList.add("hidden");
    overlay.classList.remove("flex");
}

function handleAdminUserFormOverlayClick(event) {
    if (event.target && event.target.id === "adminUserFormOverlay") closeAdminUserForm();
}

function handleGlobalKeydown(event) {
    var helpOverlay = document.getElementById("pageHelpOverlay");
    if (helpOverlay && !helpOverlay.classList.contains("hidden")) {
        if (event.key === "Escape") {
            event.preventDefault();
            closePageHelp();
        } else if (event.key === "Tab") {
            trapPageHelpFocus(event);
        }
        return;
    }
    if (event.key !== "Escape") return;
    var overlay = document.getElementById("adminUserFormOverlay");
    if (overlay && !overlay.classList.contains("hidden")) closeAdminUserForm();
}

function applyRoleDefaultsToAdminForm() {
    var role = document.getElementById("adminUserRole").value;
    var defaults = getRoleDefaultsClient(role);
    document.getElementById("adminCanViewAll").checked = defaults.canViewAllStudents;
    document.getElementById("adminCanManageUsers").checked = defaults.canManageUsers;
    document.getElementById("adminCanManageAssignments").checked = defaults.canManageAssignments;
    document.getElementById("adminCanViewWatchList").checked = defaults.canViewWatchList;
    document.getElementById("adminCanChangeRoles").checked = defaults.canChangeRoles;
    updateAdminRoleDescription();
}

function updateAdminRoleDescription() {
    var role = document.getElementById("adminUserRole").value;
    var definition = getRoleDefinitionClient(role);
    var description = definition.description || "Unrecognized role. It will be saved as Coach.";
    document.getElementById("adminUserRoleDescription").innerText = description;
}

function getRoleDefinitionClient(role) {
    if (adminRoleDefinitions[role]) return adminRoleDefinitions[role];
    return {
        role: "Coach",
        description: "Can search synchronized students, use the Assigned Watch List for active student assignments, save accessible roster students to My Watchlist, and use permitted trend features. Has no Admin-page access.",
        permissions: {
            canViewAllStudents: false,
            canManageUsers: false,
            canManageAssignments: false,
            canViewWatchList: true,
            canChangeRoles: false
        }
    };
}

function getRoleDefaultsClient(role) {
    return getRoleDefinitionClient(role).permissions || {};
}

function saveAdminUserFromForm() {
    if (isImpersonationReadOnly()) {
        showError("Exit Presentation mode before changing real users.");
        return;
    }
    if (!currentAccess || !currentAccess.canManageUsers) {
        showError("You do not have permission to manage users.");
        return;
    }

    var payload = {
        email: (selectedAdminUserEmail || document.getElementById("adminUserEmail").value).trim(),
        name: document.getElementById("adminUserName").value.trim(),
        active: document.getElementById("adminUserActive").checked,
        notes: document.getElementById("adminUserNotes").value.trim()
    };

    if (canCurrentUserChangeRoles()) {
        payload.role = document.getElementById("adminUserRole").value;
        payload.canViewAllStudents = document.getElementById("adminCanViewAll").checked;
        payload.canManageUsers = document.getElementById("adminCanManageUsers").checked;
        payload.canManageAssignments = document.getElementById("adminCanManageAssignments").checked;
        payload.canViewWatchList = document.getElementById("adminCanViewWatchList").checked;
    }

    if (!payload.email) {
        showError("Enter an email before saving a user.");
        return;
    }

    document.getElementById("adminStatusText").innerText = "Saving user...";
    var wasEditing = !!selectedAdminUserEmail;
    google.script.run
        .withSuccessHandler(function (result) {
            hideError();
            var savedUser = result && result.user ? result.user : payload;
            var savedLabel = savedUser.name || savedUser.email || "User";
            document.getElementById("adminStatusText").innerText = wasEditing ? "User changes saved." : "User added.";
            showAdminActionNotice(
                (wasEditing ? "Saved changes for " : "Added ") + savedLabel +
                (savedUser.email && savedUser.email !== savedLabel ? " (" + savedUser.email + ")" : "") + ".",
                "success"
            );
            closeAdminUserForm();
            selectedAdminUserEmail = "";
            loadAdminPanel();
        })
        .withFailureHandler(function (err) {
            document.getElementById("adminStatusText").innerText = "User save failed.";
            var message = err && err.message ? err.message : String(err);
            showAdminActionNotice("User save failed: " + message, "error");
            showError("Save failed: " + message);
        })
        .saveAdminUser(payload, getCurrentUserWriteContext());
}

function loadCoachAssignments() {
    if (!canViewAdminPanel) return;
    var coachEmail = document.getElementById("assignmentCoachEmail").value.trim();
    google.script.run
        .withSuccessHandler(renderCoachAssignments)
        .withFailureHandler(function (err) {
            showError("Assignments failed: " + (err && err.message ? err.message : String(err)));
        })
        .listCoachAssignments(coachEmail);
}

function renderCoachAssignments(assignments) {
    adminAssignments = assignments || [];
    var body = document.getElementById("assignmentRows");
    if (!adminAssignments.length) {
        body.innerHTML = '<tr><td colspan="5" class="px-4 py-6 text-center text-secondary">No assignments found.</td></tr>';
        return;
    }

    var html = "";
    for (var i = 0; i < adminAssignments.length; i++) {
        var row = adminAssignments[i];
        var studentLabel = (row.studentName ? row.studentName + " - " : "") + (row.iNumber || row.canvasId || "");
        html += '<tr class="hover:bg-gray-50 dark:hover:bg-gray-800/60">';
        html += '<td class="px-4 py-3 font-semibold text-gray-900 dark:text-white">' + escapeHtml(row.coachEmail || "") + '</td>';
        html += '<td class="px-4 py-3"><div class="font-semibold">' + escapeHtml(studentLabel) + '</div><div class="text-xs text-secondary">Canvas ID: ' + escapeHtml(row.canvasId || "") + '</div></td>';
        html += '<td class="px-4 py-3 text-xs text-secondary">' + escapeHtml(row.assignedAt || "") + '<br>' + escapeHtml(row.assignedBy || "") + '</td>';
        html += '<td class="px-4 py-3">' + (row.active ? '<span class="text-green-700 font-bold">Active</span>' : '<span class="text-red-700 font-bold">Inactive</span>') + '</td>';
        html += '<td class="px-4 py-3">';
        if (row.active) {
            var disabledAttrs = isImpersonationReadOnly() ? ' disabled title="Exit Presentation mode before changing real assignments."' : '';
            var disabledClasses = isImpersonationReadOnly() ? ' opacity-50 cursor-not-allowed' : '';
            html += '<button type="button" class="inline-flex items-center gap-1 px-3 py-1.5 border border-red-200 text-red-700 rounded-md text-xs font-bold' + disabledClasses + '" data-assignment-index="' + i + '"' + disabledAttrs + '><span class="material-symbols-outlined text-[16px]">remove_circle</span>Remove</button>';
        }
        html += '</td></tr>';
    }
    body.innerHTML = html;
}

function handleAssignmentTableClick(event) {
    var target = event.target;
    var button = target && target.closest ? target.closest("[data-assignment-index]") : null;
    if (!button) return;

    var index = parseInt(button.getAttribute("data-assignment-index"), 10);
    if (isNaN(index)) return;
    removeAssignment(index);
}

function assignStudentFromForm() {
    if (isImpersonationReadOnly()) {
        showError("Exit Presentation mode before assigning real students.");
        return;
    }
    if (!currentAccess || !currentAccess.canManageAssignments) {
        showError("You do not have permission to manage assignments.");
        return;
    }

    var payload = {
        coachEmail: document.getElementById("assignmentCoachEmail").value.trim(),
        studentIdOrINumber: document.getElementById("assignmentStudentId").value.trim(),
        notes: document.getElementById("assignmentNotes").value.trim()
    };

    if (!payload.coachEmail || !payload.studentIdOrINumber) {
        showError("Enter a coach email and student I-Number before assigning.");
        return;
    }

    document.getElementById("adminStatusText").innerText = "Assigning student...";
    google.script.run
        .withSuccessHandler(function (result) {
            hideError();
            var assignment = result && result.assignment ? result.assignment : payload;
            var studentLabel = assignment.studentName || assignment.iNumber || assignment.canvasId || payload.studentIdOrINumber;
            var coachLabel = assignment.coachEmail || payload.coachEmail;
            document.getElementById("adminStatusText").innerText = result && result.unchanged
                ? "Student was already assigned."
                : "Student assigned.";
            showAdminActionNotice(
                studentLabel + (result && result.unchanged ? " is already assigned to " : " was assigned to ") + coachLabel + ".",
                "success"
            );
            loadCoachAssignments();
            loadAdminUsers();
            loadAuditLog();
        })
        .withFailureHandler(function (err) {
            document.getElementById("adminStatusText").innerText = "Assignment failed.";
            var message = err && err.message ? err.message : String(err);
            showAdminActionNotice("Assignment failed: " + message, "error");
            showError("Assignment failed: " + message);
        })
        .assignStudentToCoach(payload, getCurrentUserWriteContext());
}

function removeAssignment(index) {
    if (isImpersonationReadOnly()) {
        showError("Exit Presentation mode before removing real assignments.");
        return;
    }
    if (!currentAccess || !currentAccess.canManageAssignments) {
        showError("You do not have permission to manage assignments.");
        return;
    }
    var row = adminAssignments[index];
    if (!row) return;

    document.getElementById("adminStatusText").innerText = "Removing assignment...";
    google.script.run
        .withSuccessHandler(function () {
            hideError();
            document.getElementById("adminStatusText").innerText = "Assignment removed.";
            showAdminActionNotice(
                "Removed " + (row.studentName || row.iNumber || row.canvasId || "student") +
                " from " + (row.coachEmail || "the selected coach") + ".",
                "success"
            );
            loadCoachAssignments();
            loadAuditLog();
        })
        .withFailureHandler(function (err) {
            document.getElementById("adminStatusText").innerText = "Remove failed.";
            var message = err && err.message ? err.message : String(err);
            showAdminActionNotice("Remove failed: " + message, "error");
            showError("Remove failed: " + message);
        })
        .removeStudentAssignment(row.coachEmail, row.iNumber || row.canvasId, getCurrentUserWriteContext());
}

function loadAuditLog() {
    if (!canViewAdminPanel) return;
    google.script.run
        .withSuccessHandler(renderAuditLog)
        .withFailureHandler(function (err) {
            showError("Audit log failed: " + (err && err.message ? err.message : String(err)));
        })
        .getRecentAdminAuditLog(50);
}

function renderAuditLog(rows) {
    var logs = rows || [];
    var body = document.getElementById("auditLogRows");
    if (!logs.length) {
        body.innerHTML = '<tr><td colspan="5" class="px-4 py-6 text-center text-secondary">No audit events yet.</td></tr>';
        return;
    }

    var html = "";
    for (var i = 0; i < logs.length; i++) {
        var row = logs[i];
        var target = row.targetEmail || row.targetINumber || "";
        html += '<tr class="hover:bg-gray-50 dark:hover:bg-gray-800/60">';
        html += '<td class="px-4 py-3 text-xs text-secondary">' + escapeHtml(formatAuditTime(row.timestamp)) + '</td>';
        html += '<td class="px-4 py-3">' + escapeHtml(row.actorEmail || "") + '</td>';
        html += '<td class="px-4 py-3 font-semibold">' + escapeHtml(row.action || "") + '</td>';
        html += '<td class="px-4 py-3">' + escapeHtml(target) + '</td>';
        html += '<td class="px-4 py-3">' + escapeHtml(row.result || "") + '</td>';
        html += '</tr>';
    }
    body.innerHTML = html;
}

function formatAuditTime(value) {
    if (!value) return "";
    var d = new Date(value);
    if (isNaN(d.getTime())) return value;
    return d.toLocaleString();
}

// ═══════════ GRADE HISTORY ═══════════
var currentHistoryGroup = "weekly";

function changeHistoryGroup(group, btn) {
    var btns = btn.parentElement.querySelectorAll(".group-btn");
    for (var i = 0; i < btns.length; i++) btns[i].classList.remove("active");
    btn.classList.add("active");

    var customRange = document.getElementById("historyCustomRange");
    if (group === "custom") {
        customRange.classList.remove("hidden");
        return;
    }
    customRange.classList.add("hidden");
    loadGradeHistory(group);
}

function loadGradeHistory(groupBy) {
    if (!currentStudentId) return;

    currentHistoryGroup = groupBy;
    var requestedStudentId = currentStudentId;
    var requestSequence = ++gradeHistoryRequestSequence;
    document.getElementById("historyResults").innerHTML = "";
    document.getElementById("historyEmpty").classList.add("hidden");
    document.getElementById("historyLoadingState").classList.remove("hidden");
    document.getElementById("historyStatusText").innerText = "Loading grade history from daily sample snapshots...";

    var fromStr = "";
    var toStr = "";
    if (groupBy === "custom") {
        fromStr = document.getElementById("historyFrom").value;
        toStr = document.getElementById("historyTo").value;
    }

    google.script.run
        .withSuccessHandler(function (data) {
            if (requestSequence !== gradeHistoryRequestSequence || requestedStudentId !== currentStudentId) return;
            renderGradeHistory(data);
        })
        .withFailureHandler(function (err) {
            if (requestSequence !== gradeHistoryRequestSequence || requestedStudentId !== currentStudentId) return;
            document.getElementById("historyLoadingState").classList.add("hidden");
            document.getElementById("historyResults").innerHTML =
                '<div class="p-6 text-center text-red-500 font-medium">Error: ' + (err && err.message ? err.message : String(err)) + '</div>';
        })
        .getGradeHistoryData(currentStudentId, groupBy, fromStr, toStr);
}

function renderGradeHistory(data) {
    document.getElementById("historyLoadingState").classList.add("hidden");
    var container = document.getElementById("historyResults");
    container.innerHTML = "";

    if (data.error) {
        document.getElementById("historyEmpty").classList.remove("hidden");
        document.getElementById("historyEmpty").innerText = data.error;
        document.getElementById("historyStatusText").innerText = "View how grades changed over time. Data comes from daily sample snapshots.";
        return;
    }

    document.getElementById("historyStatusText").innerText = getGradeHistoryStatusText(data);

    if (!data.periods || data.periods.length === 0) {
        document.getElementById("historyEmpty").classList.remove("hidden");
        return;
    }

    var historyCourses = [];
    var courseSet = {};
    for (var p = 0; p < data.periods.length; p++) {
        var courses = data.periods[p].courses || [];
        for (var c = 0; c < courses.length; c++) {
            var courseKey = courses[c].courseId ? String(courses[c].courseId) : courses[c].name;
            if (!courseSet[courseKey]) {
                courseSet[courseKey] = true;
                historyCourses.push({
                    key: courseKey,
                    label: courses[c].fullName || courses[c].name
                });
            }
        }
    }

    for (var ci = 0; ci < historyCourses.length; ci++) {
        var historyCourse = historyCourses[ci];
        var card = document.createElement("div");
        card.className = "bg-white dark:bg-surface-dark rounded-lg border border-border-light dark:border-border-dark shadow-sm overflow-hidden";

        var html = '';
        html += '<div class="p-4 bg-gray-50 dark:bg-gray-800 border-b border-border-light dark:border-border-dark">';
        html += '<h4 class="text-base font-bold text-gray-900 dark:text-white">' + historyCourse.label + '</h4>';
        html += '</div>';

        html += '<div class="p-4 overflow-x-auto">';
        html += '<div class="flex gap-2">';

        for (var p = 0; p < data.periods.length; p++) {
            var period = data.periods[p];
            var courseData = null;
            if (period.courses) {
                for (var cc = 0; cc < period.courses.length; cc++) {
                    var periodCourseKey = period.courses[cc].courseId ? String(period.courses[cc].courseId) : period.courses[cc].name;
                    if (periodCourseKey === historyCourse.key) {
                        courseData = period.courses[cc];
                        break;
                    }
                }
            }

            var gradeText = courseData ? courseData.grade : "—";
            var gp = getGradeParts(gradeText);
            var deltaHtml = "";

            if (courseData) {
                if (courseData.direction === "up") {
                    deltaHtml = '<div class="delta-up text-[10px] font-bold flex items-center justify-center gap-0.5"><span class="material-symbols-outlined text-[14px]">arrow_upward</span>+' + Math.abs(courseData.delta).toFixed(1) + '%</div>';
                } else if (courseData.direction === "down") {
                    deltaHtml = '<div class="delta-down text-[10px] font-bold flex items-center justify-center gap-0.5"><span class="material-symbols-outlined text-[14px]">arrow_downward</span>' + Math.abs(courseData.delta).toFixed(1) + '%</div>';
                } else if (courseData.direction === "same") {
                    deltaHtml = '<div class="delta-same text-[10px] font-bold">— 0%</div>';
                } else if (courseData.direction === "new") {
                    deltaHtml = '<div class="delta-new text-[10px] font-bold">new</div>';
                }
            }

            html += '<div class="history-cell text-center p-3 rounded-lg border border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/30">';
            html += '<div class="text-[10px] font-bold text-gray-500 uppercase tracking-wider">' + period.label + '</div>';
            if (period.sublabel) {
                html += '<div class="text-[9px] text-gray-400">' + period.sublabel + '</div>';
            }
            html += '<div class="text-lg font-black text-gray-900 dark:text-white mt-1">' + gp.percent + '</div>';
            html += '<div class="text-[10px] font-bold text-gray-500">' + gp.letter + '</div>';
            html += deltaHtml;
            html += '</div>';
        }

        html += '</div></div>';
        card.innerHTML = html;
        container.appendChild(card);
    }
}

function getGradeHistoryStatusText(data) {
    if (data && data.isFakeStudent) {
        return "Showing synthetic grade history for the fake test student. No snapshot files were read.";
    }
    var status = "View how grades changed over time. Data comes from daily sample snapshots.";
    if (data && data.termName) {
        status = "Showing " + data.termName + " grade history from daily sample snapshots.";
    }
    if (data && data.termPhase === "post-term") {
        status += " Post-term snapshots remain grouped with this term.";
    }
    return status;
}

// ═══════════ REFRESH DASHBOARD WITH DATE RANGE ═══════════
function recalcInterval() {
    if (!currentStudentId) {
        showError("Search for a student first.");
        return;
    }

    var fromDate = document.getElementById("lastApptDate").value;
    var untilDate = document.getElementById("untilDate").value;
    if (!fromDate) {
        showError("Please select a From date.");
        return;
    }

    hideError();
    pendingDashboardRange = { from: fromDate, until: untilDate || "" };
    var requestedStudentId = currentStudentId;
    var requestSequence = ++dashboardRequestSequence;
    showLoading();
    document.getElementById("dashboardContent").classList.add("hidden");
    document.getElementById("auditSection").classList.add("hidden");

    google.script.run
        .withSuccessHandler(function (data) {
            if (requestSequence !== dashboardRequestSequence || requestedStudentId !== currentStudentId) return;
            renderDashboard(data);
        })
        .withFailureHandler(function (err) {
            if (requestSequence !== dashboardRequestSequence || requestedStudentId !== currentStudentId) return;
            hideLoading();
            showError("Error: " + (err && err.message ? err.message : String(err)));
        })
        .getDashboardData(currentStudentId, fromDate, untilDate || "");
}


// ═══════════ ASSIGNMENT AUDIT ═══════════
function runAudit() {
    if (!currentStudentId) {
        showError("Search for a student first.");
        return;
    }

    var fromDate = document.getElementById("lastApptDate").value;
    var untilDate = document.getElementById("untilDate").value;
    if (!fromDate) {
        showError("Please select a From date first.");
        return;
    }

    hideError();
    var requestedStudentId = currentStudentId;
    var requestSequence = ++auditRequestSequence;
    var auditSection = document.getElementById("auditSection");
    auditSection.classList.remove("hidden");
    document.getElementById("auditLoadingState").classList.remove("hidden");
    document.getElementById("auditResults").innerHTML = "";

    var selectedDate = new Date(fromDate + "T00:00:00");
    var endDate = untilDate ? new Date(untilDate + "T23:59:59") : new Date();
    var selDateStr = selectedDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    var endDateStr = endDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    document.getElementById("auditDateRange").innerText = selDateStr + " to " + endDateStr;

    google.script.run
        .withSuccessHandler(function (data) {
            if (requestSequence !== auditRequestSequence || requestedStudentId !== currentStudentId) return;
            renderAudit(data);
        })
        .withFailureHandler(function (err) {
            if (requestSequence !== auditRequestSequence || requestedStudentId !== currentStudentId) return;
            document.getElementById("auditLoadingState").classList.add("hidden");
            document.getElementById("auditResults").innerHTML =
                '<div class="p-6 text-center text-red-500 font-medium">Error running audit: ' + (err && err.message ? err.message : String(err)) + '</div>';
        })
        .getIntervalAssignmentAudit(currentStudentId, fromDate, untilDate || "");
}

function renderAudit(data) {
    document.getElementById("auditLoadingState").classList.add("hidden");
    var container = document.getElementById("auditResults");
    container.innerHTML = "";

    if (data && data.selectedInterval && data.selectedInterval.from && data.selectedInterval.until) {
        setAuditDateInputs(data.selectedInterval.from, data.selectedInterval.until);
        updateDashboardTermStatus(data);
        var selectedDate = new Date(data.selectedInterval.from + "T00:00:00");
        var endDate = new Date(data.selectedInterval.until + "T23:59:59");
        var selDateStr = selectedDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
        var endDateStr = endDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
        document.getElementById("auditDateRange").innerText = selDateStr + " to " + endDateStr;
    }

    if (data.error) {
        container.innerHTML = '<div class="p-6 text-center text-red-500 font-medium">' + data.error + '</div>';
        return;
    }

    if (!data.audits || data.audits.length === 0) {
        container.innerHTML = '<div class="p-6 text-center text-gray-400 italic">No assignments due in this interval.</div>';
        return;
    }

    for (var a = 0; a < data.audits.length; a++) {
        var courseAudit = data.audits[a];
        var totalInInterval = courseAudit.onTimeCount + courseAudit.lateCount + (courseAudit.missingCount || 0);
        var onTimePct = totalInInterval > 0 ? Math.round((courseAudit.onTimeCount / totalInInterval) * 100) : 0;

        var html = '';
        html += '<div class="audit-enter bg-white dark:bg-surface-dark rounded-lg border border-border-light dark:border-border-dark shadow-sm overflow-hidden">';

        // Course Header
        html += '<div class="p-4 bg-gray-50 dark:bg-gray-800 border-b border-border-light dark:border-border-dark flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">';
        html += '<h4 class="text-lg font-bold text-gray-900 dark:text-white">' + courseAudit.courseName + '</h4>';
        html += '<div class="flex items-center gap-3 text-sm font-bold">';
        html += '<span class="audit-badge-ontime px-2 py-1 rounded-full">' + courseAudit.onTimeCount + ' On-Time</span>';
        html += '<span class="audit-badge-late px-2 py-1 rounded-full">' + courseAudit.lateCount + ' Late</span>';
        html += '<span class="px-2 py-1 rounded-full bg-sky-100 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300">' + (courseAudit.upcomingCount || 0) + ' Upcoming</span>';
        html += '<span class="px-2 py-1 rounded-full bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300">' + (courseAudit.missingCount || 0) + ' Missing</span>';
        html += '<span class="px-2 py-1 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">' + onTimePct + '%</span>';
        html += '</div></div>';
        if (courseAudit.submissionsIncomplete) {
            html += '<div class="px-4 py-2 text-sm font-medium text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-900/20 border-b border-amber-100 dark:border-amber-800">Canvas submission data was incomplete for this course, so assignment status counts may be hidden.</div>';
        }

        html += '<div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-border-light dark:divide-border-dark text-base">';

        // On-Time Column
        html += '<div class="p-4">';
        html += '<h5 class="text-base font-bold uppercase tracking-wider text-green-700 dark:text-green-400 mb-3 flex items-center gap-1">';
        html += '<span class="material-symbols-outlined text-[20px]">check_circle</span>';
        html += 'On-Time (' + courseAudit.onTimeCount + ')</h5>';

        if (courseAudit.onTime.length > 0) {
            for (var oi = 0; oi < courseAudit.onTime.length; oi++) {
                var otItem = courseAudit.onTime[oi];
                var dueDateStr = formatDisplayDate(otItem.dueAt);
                var submittedDateStr = otItem.submittedAt ? formatDisplayDate(otItem.submittedAt) : "Submission recorded";
                var otGradeStr = getAuditGradeText(otItem);
                html += '<div class="flex items-start gap-3 py-2.5 border-b border-gray-100 dark:border-gray-700 last:border-0">';
                html += '<span class="material-symbols-outlined text-green-500 text-[20px] mt-0.5 shrink-0">task_alt</span>';
                html += '<div class="min-w-0">';
                html += '<span class="text-lg font-medium text-gray-800 dark:text-gray-200 block">' + otItem.name + '</span>';
                html += '<span class="text-base text-gray-500 dark:text-gray-400">Due: ' + dueDateStr + ' &middot; Submitted: ' + submittedDateStr + ' &middot; Grade: <span class="font-bold text-gray-700 dark:text-gray-200">' + otGradeStr + '</span> &middot; <span class="text-green-600 font-bold">On time</span></span>';
                html += '</div></div>';
            }
        } else {
            html += '<p class="text-base text-gray-400 italic">None</p>';
        }
        html += '</div>';

        // Late Column
        html += '<div class="p-4">';
        html += '<h5 class="text-base font-bold uppercase tracking-wider text-orange-700 dark:text-orange-400 mb-3 flex items-center gap-1">';
        html += '<span class="material-symbols-outlined text-[20px]">schedule</span>';
        html += 'Late (' + courseAudit.lateCount + ')</h5>';

        if (courseAudit.late.length > 0) {
            for (var li = 0; li < courseAudit.late.length; li++) {
                var lateItem = courseAudit.late[li];
                var lateDueStr = formatDisplayDate(lateItem.dueAt);
                var lateSubmittedStr = lateItem.submittedAt ? formatDisplayDate(lateItem.submittedAt) : "No timestamp";
                var lateGradeStr = getAuditGradeText(lateItem);
                html += '<div class="flex items-start gap-3 py-2.5 border-b border-gray-100 dark:border-gray-700 last:border-0">';
                html += '<span class="material-symbols-outlined text-orange-600 text-[20px] mt-0.5 shrink-0">schedule</span>';
                html += '<div class="min-w-0">';
                html += '<span class="text-lg font-medium text-gray-800 dark:text-gray-200 block">' + lateItem.name + '</span>';
                html += '<span class="text-base text-gray-500 dark:text-gray-400">Due: ' + lateDueStr + ' &middot; Submitted: ' + lateSubmittedStr + ' &middot; Grade: <span class="font-bold text-gray-700 dark:text-gray-200">' + lateGradeStr + '</span> &middot; <span class="text-orange-600 font-bold">Late</span></span>';
                html += '</div></div>';
            }
        } else {
            html += '<p class="text-base text-gray-400 italic">None</p>';
        }
        html += '</div>';

        // Upcoming Column
        html += '<div class="p-4">';
        html += '<h5 class="text-base font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 mb-3 flex items-center gap-1">';
        html += '<span class="material-symbols-outlined text-[20px]">event_upcoming</span>';
        html += 'Upcoming (' + (courseAudit.upcomingCount || 0) + ')</h5>';

        if (courseAudit.upcoming && courseAudit.upcoming.length > 0) {
            for (var ui = 0; ui < courseAudit.upcoming.length; ui++) {
                var upcomingItem = courseAudit.upcoming[ui];
                var upcomingDueStr = formatDisplayDate(upcomingItem.dueAt);
                html += '<div class="flex items-start gap-3 py-2.5 border-b border-gray-100 dark:border-gray-700 last:border-0">';
                html += '<span class="material-symbols-outlined text-sky-600 text-[20px] mt-0.5 shrink-0">event_upcoming</span>';
                html += '<div class="min-w-0">';
                html += '<span class="text-lg font-medium text-gray-800 dark:text-gray-200 block">' + upcomingItem.name + '</span>';
                html += '<span class="text-base text-gray-500 dark:text-gray-400">Due: ' + upcomingDueStr + ' &middot; <span class="text-sky-600 font-bold">Upcoming</span></span>';
                html += '</div></div>';
            }
        } else {
            html += '<p class="text-base text-gray-400 italic">None</p>';
        }
        html += '</div>';

        // Missing Column
        html += '<div class="p-4">';
        html += '<h5 class="text-base font-bold uppercase tracking-wider text-red-700 dark:text-red-400 mb-3 flex items-center gap-1">';
        html += '<span class="material-symbols-outlined text-[20px]">cancel</span>';
        html += 'Missing (' + (courseAudit.missingCount || 0) + ')</h5>';

        if (courseAudit.missing && courseAudit.missing.length > 0) {
            for (var mi = 0; mi < courseAudit.missing.length; mi++) {
                var missingItem = courseAudit.missing[mi];
                var missingDueStr = formatDisplayDate(missingItem.dueAt);
                html += '<div class="flex items-start gap-3 py-2.5 border-b border-gray-100 dark:border-gray-700 last:border-0">';
                html += '<span class="material-symbols-outlined text-red-600 text-[20px] mt-0.5 shrink-0">close</span>';
                html += '<div class="min-w-0">';
                html += '<span class="text-lg font-medium text-gray-800 dark:text-gray-200 block">' + missingItem.name + '</span>';
                var missingReason = missingItem.gradedWithoutSubmission ? "No student submission; grade exists" : "Missing";
                var missingGradeStr = getAuditGradeText(missingItem);
                html += '<span class="text-base text-gray-500 dark:text-gray-400">Due: ' + missingDueStr + ' &middot; Grade: <span class="font-bold text-gray-700 dark:text-gray-200">' + missingGradeStr + '</span> &middot; <span class="text-red-600 font-bold">' + missingReason + '</span></span>';
                html += '</div></div>';
            }
        } else {
            html += '<p class="text-base text-gray-400 italic">None</p>';
        }
        html += '</div>';

        html += '</div></div>';

        var div = document.createElement("div");
        div.innerHTML = html;
        container.appendChild(div.firstChild);
    }
}
