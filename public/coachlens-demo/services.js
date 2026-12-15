// Local implementation of the coach-facing Apps Script calls. All views read the
// same enrollment, assignment and submission rows. No access to a school is needed.
function createDemoServices(database, now) {
  const { students, courses, enrollments, assignments, submissions, reviews, metadata } = database.data;
  const { day } = CoachDatabase;
  const { term, days } = metadata[0];
  const start = new Date(term.start_at);
  const dates = {
    termName: term.name, termPhase: "active", termStartAt: term.start_at, termEndAt: term.end_at,
    startAt: term.start_at, endAt: term.end_at, currentWeek: 10, weeks: getTermWeekRanges_(term, 12)
  };
  const byId = new Map(students.map(s => [s.id, s]));
  const tasks = new Map(courses.map(c => [c.id, assignments.filter(a => a.courseId === c.id)]));
  const results = new Map(submissions.map(row => [row.id, row]));
  const courseById = new Map(courses.map(course => [course.id, course]));
  const schedules = new Map(students.map(s => [s.id, []]));
  for (const { studentId, courseId } of enrollments) {
    const course = courseById.get(courseId);
    const work = tasks.get(courseId).map(task => {
      const submission = results.get(studentId + "/" + task.id);
      return { ...task, submission, canvasMissing: submission.missing === true };
    });
    schedules.get(studentId).push({ ...course, work });
  }
  for (const schedule of schedules.values()) schedule.sort((a, b) => a.id - b.id);

  function studentFor(id) {
    const value = String(id).trim();
    const student = byId.get(value) || students.find(s => s.canvasId === value);
    if (!student) throw new Error("Choose a student in the demo roster or enter an ID from 900000001 to 900000020.");
    return student;
  }

  function range(from, until) {
    if (from && until && from > until) throw new Error("Choose a start date on or before the end date.");
    return getReportingTermIntervalRange_(term, from, until);
  }

  function scoreAt(course, date) {
    let earned = 0;
    let possible = 0;
    for (const task of course.work) {
      const sub = task.submission;
      const recorded = sub.graded_at || getEffectiveDueAt_(task, sub, course.id);
      if (sub.excused || sub.score == null || new Date(recorded) > date) continue;
      earned += sub.score;
      possible += task.points_possible;
    }
    return possible ? Math.round(10000 * earned / possible) / 100 : null;
  }

  function meanGrade(schedule, date) {
    const values = schedule.map(course => scoreAt(course, date)).filter(score => score !== null);
    return values.length ? values.reduce((total, value) => total + value, 0) / values.length : null;
  }

  function dashboardCourse(course, interval) {
    const metrics = calculateAssignmentMetrics(course.work, start, interval.start, interval.end, course.id);
    const grade = formatGradeFromNumericScore_(scoreAt(course, now));
    const activity = course.work.map(a => a.submission.graded_at).filter(Boolean).sort();
    const recovery = buildCourseRecoveryPlan_(course.work, metrics.missingList, grade.score, course.id, {}, {});
    const result = {
      courseId: course.id, name: course.name, grade: grade.displayText, gradeScore: grade.score,
      gradeStatus: getGradeColor(grade.score), gradeEstimated: false, ...metrics,
      missing: metrics.missingCount, late: metrics.lateCount, upcoming: metrics.upcomingCount,
      onTime: metrics.onTimeCount + "/" + metrics.intervalTotal, recovery,
      lastActivityAt: activity.at(-1), totalActivitySeconds: activity.length * 1800, dataIncomplete: false
    };
    result.courseHealth = buildDashboardCourseHealth_(result);
    return result;
  }

  function dashboard(id, from, until) {
    const student = studentFor(id);
    const schedule = schedules.get(student.id);
    const interval = range(from, until);
    const cards = schedule.map(course => dashboardCourse(course, interval));
    const delta = Math.round((meanGrade(schedule, now) - meanGrade(schedule, day(now, -7, now.getHours()))) * 10) / 10;
    const trend = { available: true, delta, label: (delta > 0 ? "+" : "") + delta + " points over 7 days" };
    const onlineCourseCount = schedule.filter(course => course.online).length;
    return {
      studentName: student.name, canvasUserId: student.canvasId, courses: cards,
      canViewStudentTrends: true, currentTerm: dates, reportingTerm: dates,
      selectedInterval: { from: interval.from, until: interval.until },
      onlineCourseCount, hasOnlineCourses: onlineCourseCount > 0, onlineCourseClassificationComplete: true,
      coachSummary: buildDashboardCoachSummary_(cards, trend), recoveryView: buildStudentRecoveryView_(cards)
    };
  }

  function audit(id, from, until) {
    const interval = range(from, until);
    const schedule = schedules.get(studentFor(id).id);
    const audits = schedule.map(course => {
      const work = filterAssignmentsForAnalysis_(course.work, start, interval.end, course.id);
      return auditCourse(course, work, interval.start, interval.end);
    }).filter(Boolean);
    return { audits, reportingTerm: dates, selectedInterval: { from: interval.from, until: interval.until } };
  }

  function history(id, mode = "weekly", from, until) {
    const student = studentFor(id);
    const schedule = schedules.get(student.id);
    const snapshots = Array.from({ length: days + 1 }, (_, offset) => {
      const date = day(start, offset, 23);
      return {
        date: formatDateInputValue_(date),
        courses: schedule.map(course => ({
          courseId: course.id, name: course.name, grade: formatGradeFromNumericScore_(scoreAt(course, date)).displayText
        }))
      };
    });
    let periods;
    if (mode === "daily") periods = groupHistoryDaily_(snapshots);
    else if (mode === "monthly") periods = groupHistoryMonthly_(snapshots);
    else if (mode === "custom") periods = groupHistoryCustom_(snapshots, from, until);
    else periods = groupHistoryWeekly_(snapshots, start);
    addHistoryDeltas_(periods);
    return { ...dates, studentId: student.id, groupBy: mode, periods };
  }

  function weeklyReviews(id) {
    const student = studentFor(id);
    const items = reviews.filter(row => row.studentId === student.id).sort((a,b) => b.week - a.week);
    const cards = items.map(row => {
      const assessed = row.completed;
      const rubric = [
        ["Goal", row.comment], ["Action plan", row.action], ["Follow-up", "Check the next submission together."]
      ].map(([description, comment]) => ({
        description, assessed, comment: assessed ? comment : "", pointsPossible: 2, pointsAwarded: assessed ? 2 : null,
        ratings: ["Missing", "In progress", "Complete"].map((label, points) => ({
          description: label, points, selected: assessed && points === 2
        }))
      }));
      const reviewed = day(row.dueAt, -1, 10).toISOString();
      return {
        assignmentId: row.id, assignmentName: "Week " + row.week + " · Weekly Coaching Review",
        weekNumber: row.week, isCurrent: !assessed, isPast: assessed, hasRecordedWork: assessed, dueAt: row.dueAt,
        status: assessed ? { key: "graded", label: "Reviewed" } : { key: "not_started", label: "Not started" },
        grade: { available: assessed, display: assessed ? "6 / 6" : "Not reviewed" }, rubric,
        comments: assessed ? [{ authorName: "Demo coach", comment: row.comment, createdAt: reviewed }] : [],
        latestCommentAt: assessed ? reviewed : null, studentReplyCount: 0, gradedAt: assessed ? reviewed : null
      };
    });
    return { studentName: student.name, enrolled: true, currentWeekNumber: 10, reviewCount: cards.length,
      completedReviewCount: cards.filter(card => card.isPast).length, reviews: cards };
  }

  function noteHistory(student, notes) {
    const entries = notes.filter(row => row.iNumber === student.id);
    const review = reviews.find(row => row.studentId === student.id && row.week === 9);
    if (student.coach !== 2) entries.push({
      iNumber: student.id, timestamp: day(review.dueAt, -1, 10).toISOString(), type: "Appointment",
      status: ["Contacted", "Waiting", "New", "Resolved"][student.coach], coachEmail: "coach@example.com",
      notes: review.comment, actionItems: review.action, followUpDate: formatDateInputValue_(day(review.dueAt, 7))
    });
    entries.sort((a,b) => b.timestamp.localeCompare(a.timestamp));
    return { rows: entries, latest: entries[0] || null };
  }

  async function interventions(id) {
    return noteHistory(studentFor(id), await database.rows("notes"));
  }

  async function saveIntervention(entry) {
    const student = studentFor(entry.iNumber);
    if (!entry.notes.trim() && !entry.actionItems.trim() && !entry.outcome.trim()) {
      return { error: "Add sample notes, an action item or an outcome." };
    }
    await database.update("notes", {
      ...entry, id: crypto.randomUUID(), timestamp: new Date().toISOString(), coachEmail: "coach@example.com"
    });
    return interventions(student.id);
  }

  async function personal() {
    const saved = await database.rows("watchlist");
    return { canMaintainPersonalWatchList: true, personalStudentKeys: saved.map(row => "i:" + row.id) };
  }

  async function setSaved(id, included) {
    await database.update("watchlist", { id: studentFor(id).id }, !included);
    return personal();
  }

  function riskAt(schedule, asOf) {
    const weekAgo = day(asOf, -7, asOf.getHours());
    const grades = schedule.map(c => scoreAt(c, asOf)).filter(g => g !== null);
    const work = schedule.flatMap(c => c.work);
    const completed = work.filter(a => a.submission.graded_at && new Date(a.submission.graded_at) <= asOf);
    const missingCount = work.filter(a => a.submission.missing && new Date(a.due_at) <= asOf).length;
    const recentLateCount = completed.filter(a => a.submission.late && new Date(a.submission.graded_at) > weekAgo).length;
    const averageGrade = meanGrade(schedule, asOf);
    const worstGrade = Math.min(...grades);
    const last = completed.map(a => a.submission.graded_at).sort().at(-1);
    const daysSinceLastActivity = Math.floor((asOf - new Date(last)) / 86400000);
    const metrics = {
      averageGrade, worstGrade, missingCount, recentLateCount, gradeDataAvailable: grades.length > 0,
      averageGradeDrop7Day: Math.max(0, meanGrade(schedule, weekAgo) - averageGrade),
      daysSinceLastActivity, neverAccessedCourseCount: 0, gradedAssignmentCount: completed.length,
      strugglingWhileActive: worstGrade < 70 && daysSinceLastActivity <= 3,
      activeWithMissingWork: missingCount > 0 && daysSinceLastActivity <= 3
    };
    return { metrics, ...calculateTransparentRisk_(metrics) };
  }

  async function watchList() {
    const notes = await database.rows("notes");
    const rows = students.map(student => {
      const schedule = schedules.get(student.id);
      const risk = riskAt(schedule, now);
      const previous = riskAt(schedule, day(now, -7, now.getHours()));
      const { courses, coachSummary } = dashboard(student.id);
      return {
        iNumber: student.id, studentName: student.name, canvasId: student.canvasId, personalStudentKey: "i:" + student.id,
        riskScore: risk.score, riskPriorityScore: risk.priorityScore, metrics: risk.metrics, riskDataAvailable: true,
        summaryReasons: risk.reasons, trend7Day: Math.round((risk.score - previous.score) * 10) / 10,
        studentPattern: coachSummary.studentPattern, suggestedAction: coachSummary.suggestedAction,
        intervention: noteHistory(student, notes).latest,
        coursesAtRisk: courses.filter(c => c.missing || c.gradeScore < 75).map(c => ({ courseName: c.name }))
      };
    });
    decorateRiskListRows_(rows);
    return { ...dates, ...await personal(), rows, viewScope: "global", snapshotDate: formatDateInputValue_(now) };
  }

  function onlineRoster() {
    const rows = students.filter(s => schedules.get(s.id).some(c => c.online))
      .map(s => ({ iNumber: s.id, studentName: s.name, canvasId: s.canvasId }));
    return { rows, lastUpdated: now.toISOString() };
  }

  function onlineActivity(id) {
    const student = studentFor(id);
    const schedule = schedules.get(student.id).filter(c => c.online);
    if (!schedule.length) return { courses: [], onlineCourseCount: 0, onlineCourseClassificationComplete: true };
    const events = schedule.flatMap(course => course.work.filter(a => a.submission.submitted_at).map(task => ({
      title: task.name, courseName: course.name, at: task.submission.submitted_at,
      type: "submission", detail: task.submission.late ? "Submitted late" : "Submitted on time"
    }))).sort((a,b) => b.at.localeCompare(a.at));
    function activity(items) {
      const dailyActivity14 = Array.from({ length: 14 }, (_, i) => {
        const date = formatDateInputValue_(day(now, i - 13));
        const total = items.filter(event => formatDateInputValue_(new Date(event.at)) === date).length;
        return { date, total };
      });
      const recent = dailyActivity14.slice(-7);
      return {
        dailyActivity14, activeDays7: recent.filter(d => d.total).length,
        activeDays30: new Set(items.filter(e => new Date(e.at) >= day(now,-29))
          .map(e => formatDateInputValue_(new Date(e.at)))).size,
        daysSinceMeaningfulActivity: items.length ? Math.floor((now - new Date(items[0].at)) / 86400000) : null,
        currentWeekViews: null, currentWeekParticipations: items.filter(e => new Date(e.at) >= day(start, 63)).length,
        activeDays14: dailyActivity14.filter(d => d.total).length,
        recentSubmissionCount: recent.reduce((total,d) => total + d.total, 0),
        lastMeaningfulActivityAt: items[0]?.at || null
      };
    }
    const risk = riskAt(schedule, now);
    const online = schedule.map(course => {
      const card = dashboardCourse(course, range());
      const engagement = activity(events.filter(e => e.courseName === course.name));
      const severity = riskAt([course], now).level;
      const next = card.upcomingList[0];
      const nextDueItem = next ? { ...next, title: next.name } : null;
      const submitted = course.work.filter(a => a.submission.submitted_at);
      const leads = submitted.map(a => (new Date(getEffectiveDueAt_(a, a.submission, course.id)) -
        new Date(a.submission.submitted_at)) / 3600000);
      const past = course.work.filter(a => new Date(a.due_at) < now && !a.submission.excused).reverse();
      const streak = past.findIndex(a => !a.submission.missing && !a.submission.late);
      const recovery = card.recovery.candidates.find(c => c.available) || null;
      return {
        ...card, engagement, canvasAnalytics: { available: false },
        courseWeek: { available: true, weekNumber: 10, label: "Week 10" },
        summary: { ...engagement, severity, severityLabel: getRiskLabel_(severity), missingCount: card.missing, nextDueItem },
        assignmentBehavior: {
          available: true, nextDueItem, highestValueRecoveryItem: recovery && { ...recovery, title: recovery.name },
          missingCount: card.missing, pageViewEvidenceAvailable: false, lateMissingStreak: streak < 0 ? past.length : streak,
          averageLeadHours: leads.length ? leads.reduce((sum, n) => sum + n, 0) / leads.length : null,
          lastMinuteRate: leads.length ? Math.round(leads.filter(n => n >= 0 && n <= 24).length * 100 / leads.length) : null
        },
        moduleRequirements: { available: false, message: "The demo uses submission history only." },
        assignmentTiming: { onTime: card.onTimeCount, missing: card.missing, late: card.late, floating: 0 }
      };
    });
    const summary = buildDashboardCoachSummary_(online, null);
    const grouped = new Map();
    for (const event of events) {
      const date = formatDateInputValue_(new Date(event.at));
      if (!grouped.has(date)) grouped.set(date, { date, displayDate: date, summary: "Course submissions", events: [] });
      grouped.get(date).events.push(event);
    }
    return {
      onlineCourseCount: online.length, onlineCourseClassificationComplete: true, courses: online,
      timeline: { groups: [...grouped.values()], rawEventCount: events.length }, studentPattern: summary.studentPattern,
      snapshot: {
        ...activity(events), severity: risk.level, severityLabel: getRiskLabel_(risk.level),
        headline: summary.mainIssue, suggestedAction: summary.suggestedAction, pattern: summary.studentPattern,
        missingCount: summary.totalMissing, riskScore: risk.score, riskConfidence: "Sample submission data"
      }
    };
  }

  async function manager() {
    const notes = await database.rows("notes");
    const rows = Array.from({length: 4}, (_, i) => {
      const assigned = students.filter(s => s.coach === i);
      const history = assigned.flatMap(s => noteHistory(s, notes).rows);
      const followUps = history.filter(r => r.followUpDate && r.status !== "Resolved");
      return {
        name: "Sample coach " + (i+1), active: true, assignedStudentCount: assigned.length,
        recentInteractionCount: history.length, lastActivityAt: history.map(row => row.timestamp).sort().at(-1),
        openFollowUpCount: followUps.length, overdueFollowUpCount: followUps.filter(r => r.followUpDate < metadata[0].date).length
      };
    });
    const sum = key => rows.reduce((total,row) => total + row[key], 0);
    return { rows, generatedAt: now.toISOString(), summary: {
      activeCoaches: rows.length, inactiveCoaches: 0, assignedStudents: students.length,
      recentInteractions: sum("recentInteractionCount"), openFollowUps: sum("openFollowUpCount"),
      overdueFollowUps: sum("overdueFollowUpCount")
    } };
  }

  return {
    getAdminPanelBootstrap: () => ({
      access: {
        allowed: true, role: "Access Manager", canViewManagerPages: true,
        canViewWatchList: true, canMaintainPersonalWatchList: true
      },
      runtimeConfig: { features: {
        coachingEngagement: true, interventions: true, studentPatterns: true,
        onlineStudents: true, onlineActivity: true, personalWatchLists: true, adminPanel: true
      } }
    }),
    getAuditIntervalDefaults: () => ({ ...dates, reportingTerm: dates, defaultInterval: range() }),
    getDashboardData: dashboard,
    getIntervalAssignmentAudit: audit,
    getGradeHistoryData: history,
    getCoachingEngagementData: weeklyReviews,
    getStudentInterventions: interventions,
    saveStudentIntervention: saveIntervention,
    getPersonalWatchListState: personal,
    setPersonalWatchListMembership: setSaved,
    getRiskListData: watchList,
    getOnlineStudentsData: onlineRoster,
    getOnlineActivityData: onlineActivity,
    getManagerOverviewData: manager
  };
}

// Match the asynchronous google.script.run calling convention without any network requests.
if (typeof document !== "undefined") {
  const today = new Date();
  const ready = CoachDatabase.initialize(today);
  const services = ready.then(db => createDemoServices(db, today));
  function runner(success, failure) {
    return new Proxy({}, {
      get(target, method) {
        if (method === "withSuccessHandler") return fn => runner(fn, failure);
        if (method === "withFailureHandler") return fn => runner(success, fn);
        return (...args) => services.then(api => {
          if (!Object.hasOwn(api, method)) throw new Error("That service is unavailable in the public demo.");
          return api[method](...args);
        }).then(success).catch(failure || console.error);
      }
    });
  }
  window.google = { script: { run: runner() } };
  document.addEventListener("DOMContentLoaded", async () => {
    const db = await ready;
    const roster = document.getElementById("demoRoster");
    const input = document.getElementById("searchInput");
    const status = document.getElementById("demoStatus");
    roster.options[0].text = "Choose one of 20 students";
    roster.options[0].value = "";
    db.data.students.forEach(student => roster.add(new Option(student.name + " · " + student.id, student.id)));
    roster.disabled = false;
    input.value = db.data.students[0].id;
    status.textContent = db.persistent ? "20 students · 60 courses · Saved in this browser" :
      "20 students · 60 courses · Temporary session. Refreshing clears your changes.";
    if (document.fonts) {
      document.fonts.load('24px "Material Symbols Outlined"').then(loaded => {
        if (loaded.length) document.body.classList.add("icons-ready");
      }).catch(() => {});
    }
    roster.addEventListener("change", () => {
      if (!roster.value) return;
      input.value = roster.value;
      searchStudent("dashboard");
    });
    input.addEventListener("input", () => { roster.value = input.value; });
    document.getElementById("demoReset").addEventListener("click", async () => {
      if (!confirm("Clear all sample notes and saved students in this browser?")) return;
      await db.reset();
      location.reload();
    });
  });
}
