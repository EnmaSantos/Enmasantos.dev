// Pure course, submission, grade-history and watch-list rules for synthetic records.
// This file has no network or workspace dependencies.

function parseCanvasDateValue_(value) {
  return new Date(value);
}

function getGradeHistoryCourseKey_(course) {
  return String(course.courseId || course.name);
}

function isDeploymentFeatureEnabled_(flag) {
  return flag === "studentPatterns";
}

// canvas-fetch.js

function getEffectiveDueAt_(assignment, submission, sectionId) {
  if (submission && submission.cached_due_date) return submission.cached_due_date;
  if (assignment && assignment.all_dates && sectionId) {
    for (var i = 0; i < assignment.all_dates.length; i++) {
      var dateEntry = assignment.all_dates[i];
      if (!dateEntry || !dateEntry.due_at) continue;
      if (dateEntry.set_type === "CourseSection" && String(dateEntry.set_id) === String(sectionId)) {
        return dateEntry.due_at;
      }
    }
  }
  if (assignment && assignment.due_at) return assignment.due_at;
  return null;
}

function isAssignmentCurrentlyAvailable_(assignment, atDate) {
  var source = assignment || {};
  var nowTime = (atDate || new Date()).getTime();
  var unlockTime = source.unlock_at ? new Date(source.unlock_at).getTime() : NaN;
  var lockTime = source.lock_at ? new Date(source.lock_at).getTime() : NaN;
  if (!isNaN(unlockTime) && unlockTime > nowTime) return false;
  if (!isNaN(lockTime) && lockTime <= nowTime) return false;
  return true;
}

function hasStudentSubmissionEvidence_(submission) {
  if (!submission) return false;
  if (submission.submitted_at) return true;
  if (submission.workflow_state === "submitted" || submission.workflow_state === "pending_review") return true;
  if (submission.submission_type && submission.submission_type !== "none") return true;
  if (submission.attempt !== null && typeof submission.attempt !== "undefined" && Number(submission.attempt) > 0) return true;
  if (submission.body) return true;
  if (submission.url) return true;
  if (submission.attachments && submission.attachments.length > 0) return true;
  if (submission.submission_history && submission.submission_history.length > 0) {
    for (var i = 0; i < submission.submission_history.length; i++) {
      if (hasStudentSubmissionEvidence_(submission.submission_history[i])) return true;
    }
  }
  return false;
}

function hasSubmissionGradeEvidence_(submission) {
  if (!submission) return false;
  if (submission.workflow_state === "graded") return true;
  if (getSubmissionNumericScore(submission) !== null) return true;
  if (submission.entered_score !== null && submission.entered_score !== "" && typeof submission.entered_score !== "undefined" && !isNaN(parseFloat(submission.entered_score))) return true;
  if (submission.grade !== null && submission.grade !== "" && typeof submission.grade !== "undefined") {
    var normalizedGrade = String(submission.grade).toLowerCase();
    if (normalizedGrade !== "missing" && normalizedGrade !== "unsubmitted") return true;
  }
  if (submission.graded_at) return true;
  return false;
}

function isExternalToolAssignment_(assignment, submission) {
  if (submission && submission.submission_type === "external_tool") return true;
  var types = assignment && assignment.submission_types ? assignment.submission_types : [];
  return types.indexOf("external_tool") !== -1;
}

function hasSubmissionCompletionEvidence_(assignment, submission) {
  if (hasStudentSubmissionEvidence_(submission)) return true;

  // Canvas external-tool work can be graded without submitted_at, submission_type,
  // or attempt fields. Keep that exception scoped to external-tool assignments so
  // a manually entered zero on a normal online assignment is not treated as work.
  return isExternalToolAssignment_(assignment, submission) && hasSubmissionGradeEvidence_(submission);
}

function classifySubmissionTiming_(assignment, submission, dueDate, isCanvasMissing) {
  if (submission && submission.excused) return "excused";
  if (isCanvasMissing ||
    (submission && submission.missing === true) ||
    (submission && submission.late_policy_status === "missing")) {
    return "missing";
  }
  if (!hasSubmissionCompletionEvidence_(assignment, submission)) {
    var now = new Date();
    if (dueDate && !isNaN(dueDate.getTime()) && dueDate.getTime() < now.getTime()) return "missing";
    return "pending";
  }

  if (submission && submission.late === true) return "late";
  if (submission && submission.late_policy_status === "late") return "late";
  if (submission && submission.submitted_at) {
    var turnedInDate = new Date(submission.submitted_at);
    if (!isNaN(turnedInDate.getTime()) && turnedInDate.getTime() > dueDate.getTime() + 60000) {
      return "late";
    }
  }

  return "onTime";
}

function isExtraCreditAssignment(assign) {
  var title = assign && assign.name ? String(assign.name).toLowerCase() : "";
  return title.indexOf("extra credit") !== -1 || title.indexOf("bonus") !== -1 || title.indexOf("xc") !== -1;
}

function isGhostAssignment(assign) {
  if (!assign || !assign.submission_types) return false;
  var types = assign.submission_types;
  if (!Array.isArray(types)) return false;
  for (var i = 0; i < types.length; i++) {
    if (types[i] === "not_graded" || types[i] === "none") return true;
  }
  return false;
}

function getAssignmentEntryDueTime_(entry) {
  var time = entry && entry.dueAt ? new Date(entry.dueAt).getTime() : NaN;
  return isNaN(time) ? 8640000000000000 : time;
}

function compareAssignmentEntriesByDueDate_(a, b) {
  var aTime = getAssignmentEntryDueTime_(a);
  var bTime = getAssignmentEntryDueTime_(b);
  if (aTime < bTime) return -1;
  if (aTime > bTime) return 1;

  var aName = a && a.name ? String(a.name).toLowerCase() : "";
  var bName = b && b.name ? String(b.name).toLowerCase() : "";
  if (aName < bName) return -1;
  if (aName > bName) return 1;

  var originalAName = a && a.name ? String(a.name) : "";
  var originalBName = b && b.name ? String(b.name) : "";
  if (originalAName < originalBName) return -1;
  if (originalAName > originalBName) return 1;
  return 0;
}

function sortAssignmentEntriesByDueDate_(entries) {
  if (!entries || !entries.sort) return entries;
  entries.sort(compareAssignmentEntriesByDueDate_);
  return entries;
}

function calculateAssignmentMetrics(assignments, termStartDate, intervalStart, intervalEnd, sectionId) {
  var missingList = [];
  var lateList = [];
  var onTimeList = [];
  var upcomingList = [];
  var intervalTotal = 0;
  var submissionsIncomplete = assignments && assignments.fetchIncomplete;
  var now = new Date();

  for (var i = 0; i < assignments.length; i++) {
    var assign = assignments[i];
    if (isGhostAssignment(assign)) continue;
    if (assign.published === false) continue;
    if (assign.points_possible === 0 || assign.omit_from_final_grade) continue;

    var sub = assign.submission || null;
    var isExtraCredit = isExtraCreditAssignment(assign);
    var requiresOnlineSubmission = assign.submission_types &&
      assign.submission_types.indexOf("none") === -1 &&
      assign.submission_types.indexOf("on_paper") === -1 &&
      assign.submission_types.indexOf("not_graded") === -1;
    var hasStudentSubmission = hasStudentSubmissionEvidence_(sub);
    var hasGrade = hasSubmissionGradeEvidence_(sub);

    var assignEntry = {
      assignmentId: assign.id || "",
      name: assign.name || "Untitled",
      dueAt: getEffectiveDueAt_(assign, sub, sectionId),
      pointsPossible: assign.points_possible === null || assign.points_possible === "" || typeof assign.points_possible === "undefined"
        ? null
        : Number(assign.points_possible),
      unlockAt: assign.unlock_at || null,
      lockAt: assign.lock_at || null,
      assignmentGroupId: assign.assignment_group_id || null,
      onlineSubmittable: requiresOnlineSubmission,
      available: isAssignmentCurrentlyAvailable_(assign, now),
      hasFeedback: sub && Array.isArray(sub.submission_comments) ? sub.submission_comments.length > 0 : null,
      submittedAt: sub && sub.submitted_at ? sub.submitted_at : null,
      submissionGrade: formatAssignmentSubmissionGrade_(assign, sub),
      hasStudentSubmission: hasStudentSubmission,
      hasGrade: hasGrade,
      gradedWithoutSubmission: hasGrade && !hasStudentSubmission
    };

    if (submissionsIncomplete || isExtraCredit || (sub && sub.excused)) {
      // Skip cumulative missing checks for incomplete or excluded work.
    } else if (assign.canvasMissing === true) {
      missingList.push(assignEntry);
    } else {
      var effectiveDueAt = getEffectiveDueAt_(assign, sub, sectionId);
      if (!effectiveDueAt) continue;
      var d = new Date(effectiveDueAt);
      if (d >= termStartDate && d < intervalEnd) {
        var isUnsubmitted = !hasSubmissionCompletionEvidence_(assign, sub) && d.getTime() < new Date().getTime();
        if (isUnsubmitted && requiresOnlineSubmission) {
          missingList.push(assignEntry);
        }
      }
    }

    var intervalDueAt = getEffectiveDueAt_(assign, sub, sectionId);
    if (!intervalDueAt) continue;
    var dueDate = new Date(intervalDueAt);
    if (isNaN(dueDate.getTime())) continue;

    if (!submissionsIncomplete && dueDate >= now && requiresOnlineSubmission && !isExtraCredit && !(sub && sub.excused)) {
      var upcomingTiming = classifySubmissionTiming_(assign, sub, dueDate, assign.canvasMissing === true);
      if (upcomingTiming === "pending") upcomingList.push(assignEntry);
    }

    if (!submissionsIncomplete && dueDate > intervalStart && dueDate <= intervalEnd && requiresOnlineSubmission) {
      var timing = classifySubmissionTiming_(assign, sub, dueDate, assign.canvasMissing === true);
      if (timing === "excused" || timing === "pending") continue;
      if (isExtraCredit && (timing === "missing" || timing === "pending")) continue;

      intervalTotal++;
      if (timing === "onTime") {
        onTimeList.push(assignEntry);
      } else if (timing === "late") {
        lateList.push(assignEntry);
      }
    }
  }

  return {
    missingList: missingList,
    missingCount: missingList.length,
    lateList: lateList,
    lateCount: lateList.length,
    onTimeList: onTimeList,
    onTimeCount: onTimeList.length,
    upcomingList: sortAssignmentEntriesByDueDate_(upcomingList),
    upcomingCount: upcomingList.length,
    intervalTotal: intervalTotal
  };
}

function filterAssignmentsForAnalysis_(assignments, termStartDate, intervalEnd, sectionId) {
  var source = assignments || [];
  if (source.fetchIncomplete) return source;

  var filtered = [];
  for (var i = 0; i < source.length; i++) {
    var assign = source[i];
    if (!assign) continue;
    var dueAt = getEffectiveDueAt_(assign, assign.submission || null, sectionId);
    if (!dueAt) continue;
    var dueDate = new Date(dueAt);
    if (isNaN(dueDate.getTime())) continue;
    if (dueDate < termStartDate) continue;
    if (intervalEnd && dueDate > intervalEnd) continue;
    filtered.push(assign);
  }
  return filtered;
}

// grade-utils.js

function getGradeColor(score) {
  var s = parseFloat(score);
  if (isNaN(s)) return "#f8fafc";
  if (s >= 94.0) return "#37a449";
  if (s >= 90.0) return "#64b957";
  if (s >= 87.0) return "#7dc55e";
  if (s >= 84.0) return "#9ad366";
  if (s >= 80.0) return "#b8e17b";
  if (s >= 77.0) return "#d3ec95";
  if (s >= 74.0) return "#f2f9b2";
  if (s >= 70.0) return "#ffefac";
  if (s >= 67.0) return "#fed790";
  if (s >= 64.0) return "#fdba6f";
  if (s >= 60.0) return "#fca95f";
  return "#e95f3c";
}

function getLetterGradeFromScore(score) {
  var s = parseFloat(score);
  if (isNaN(s)) return "N/A";
  if (s >= 94.0) return "A";
  if (s >= 90.0) return "A-";
  if (s >= 87.0) return "B+";
  if (s >= 84.0) return "B";
  if (s >= 80.0) return "B-";
  if (s >= 77.0) return "C+";
  if (s >= 74.0) return "C";
  if (s >= 70.0) return "C-";
  if (s >= 67.0) return "D+";
  if (s >= 64.0) return "D";
  if (s >= 60.0) return "D-";
  return "F";
}

function firstPresentGradeValue_(source, keys) {
  if (!source) return null;
  for (var i = 0; i < keys.length; i++) {
    var value = source[keys[i]];
    if (value !== null && value !== "" && typeof value !== "undefined") return value;
  }
  return null;
}

function formatGradeParts_(gradesObj) {
  // Final totals include ungraded work and are not a substitute for a missing
  // current grade. In particular, current_score: null with final_score: 0 is N/A.
  var rawScore = firstPresentGradeValue_(gradesObj, [
    "current_score",
    "current_period_computed_current_score",
    "computed_current_score",
    "current_period_override_score",
    "override_score",
    "current_period_unposted_current_score",
    "unposted_current_score"
  ]);
  var parsedScore = parseFloat(rawScore);
  var hasNumericScore = rawScore !== null && rawScore !== "" && !isNaN(parsedScore);
  var percentText = hasNumericScore ? parsedScore + "%" : "N/A";

  var rawLetterValue = firstPresentGradeValue_(gradesObj, [
    "current_grade",
    "current_period_computed_current_grade",
    "computed_current_grade",
    "current_period_override_grade",
    "override_grade",
    "current_period_unposted_current_grade",
    "unposted_current_grade"
  ]);
  var rawLetter = rawLetterValue ? String(rawLetterValue).trim().toUpperCase() : "";
  var hasCanvasLetter = rawLetter && rawLetter !== "N/A";
  var letterText = hasCanvasLetter ? rawLetter : getLetterGradeFromScore(parsedScore);

  return {
    score: hasNumericScore ? parsedScore : null,
    percentText: percentText,
    letterText: letterText,
    displayText: percentText + " " + letterText
  };
}

function formatGradeFromNumericScore_(score) {
  var parsedScore = parseFloat(score);
  var hasNumericScore = !isNaN(parsedScore);
  var percentText = hasNumericScore ? parsedScore.toFixed(2).replace(/\.00$/, "") + "%" : "N/A";
  var letterText = hasNumericScore ? getLetterGradeFromScore(parsedScore) : "N/A";
  return {
    score: hasNumericScore ? parsedScore : null,
    percentText: percentText,
    letterText: letterText,
    displayText: percentText + " " + letterText
  };
}

function formatEnrollmentGradeParts(enrollment) {
  var gradeSource = {};
  var grades = enrollment && enrollment.grades ? enrollment.grades : {};
  var gradeKeys = Object.keys(grades);
  for (var i = 0; i < gradeKeys.length; i++) {
    gradeSource[gradeKeys[i]] = grades[gradeKeys[i]];
  }

  var enrollmentKeys = [
    "override_score",
    "override_grade",
    "unposted_current_score",
    "unposted_current_grade",
    "unposted_final_score",
    "unposted_final_grade",
    "current_period_override_score",
    "current_period_override_grade",
    "current_period_computed_current_score",
    "current_period_computed_current_grade",
    "current_period_computed_final_score",
    "current_period_computed_final_grade",
    "current_period_unposted_current_score",
    "current_period_unposted_current_grade",
    "current_period_unposted_final_score",
    "current_period_unposted_final_grade",
    "computed_current_score",
    "computed_current_grade",
    "computed_final_score",
    "computed_final_grade"
  ];
  for (var k = 0; k < enrollmentKeys.length; k++) {
    var key = enrollmentKeys[k];
    if (enrollment && enrollment[key] !== null && enrollment[key] !== "" && typeof enrollment[key] !== "undefined") {
      gradeSource[key] = enrollment[key];
    }
  }

  return formatGradeParts_(gradeSource);
}

function estimateGradePartsFromAssignments_(assignments) {
  var earned = 0;
  var possible = 0;
  var source = assignments || [];

  for (var i = 0; i < source.length; i++) {
    var assign = source[i];
    if (!assign || assign.published === false) continue;
    if (isGhostAssignment(assign)) continue;
    if (assign.omit_from_final_grade) continue;

    var pointsPossible = parseFloat(assign.points_possible);
    if (isNaN(pointsPossible) || pointsPossible <= 0) continue;

    var score = getSubmissionNumericScore(assign.submission || null);
    if (score === null) continue;

    earned += score;
    possible += pointsPossible;
  }

  if (possible <= 0) return formatGradeFromNumericScore_(null);

  var gradeParts = formatGradeFromNumericScore_((earned / possible) * 100);
  gradeParts.estimated = true;
  return gradeParts;
}

function parseGradeScore_(gradeStr) {
  if (!gradeStr) return null;
  var match = String(gradeStr).match(/([\d.]+)%/);
  return match ? parseFloat(match[1]) : null;
}

function getSubmissionNumericScore(submission) {
  if (!submission) return null;
  var rawScore = submission.score;
  if (rawScore === null || rawScore === "" || typeof rawScore === "undefined") return null;
  var parsed = parseFloat(rawScore);
  return isNaN(parsed) ? null : parsed;
}

function formatAssignmentSubmissionGrade_(assignment, submission) {
  if (!submission) return "N/A";

  var rawScore = submission.score;
  if (rawScore === null || rawScore === "" || typeof rawScore === "undefined") {
    rawScore = submission.entered_score;
  }

  var rawGrade = submission.grade;
  var gradeText = rawGrade !== null && rawGrade !== "" && typeof rawGrade !== "undefined"
    ? String(rawGrade)
    : "";

  var parsedScore = parseFloat(rawScore);
  var hasScore = rawScore !== null && rawScore !== "" && typeof rawScore !== "undefined" && !isNaN(parsedScore);
  var pointsPossible = assignment ? parseFloat(assignment.points_possible) : NaN;

  if (hasScore && !isNaN(pointsPossible) && pointsPossible > 0) {
    var scoreText = parsedScore.toFixed(2).replace(/\.00$/, "");
    var possibleText = pointsPossible.toFixed(2).replace(/\.00$/, "");
    if (gradeText && gradeText !== scoreText) return scoreText + "/" + possibleText + " (" + gradeText + ")";
    return scoreText + "/" + possibleText;
  }

  if (hasScore) return parsedScore.toFixed(2).replace(/\.00$/, "");
  if (gradeText) return gradeText;
  return "N/A";
}

// grade-history-service.js

function groupHistoryDaily_(snapshots) {
  var periods = [];
  for (var i = 0; i < snapshots.length; i++) {
    var d = new Date(snapshots[i].date + "T12:00:00");
    periods.push({
      label: formatShortDate_(d),
      date: snapshots[i].date,
      courses: snapshots[i].courses
    });
  }
  return periods;
}

function groupHistoryWeekly_(snapshots, termStart) {
  var weekMap = {};
  // Count calendar days. A local week can contain 167 or 169 hours.
  var startDay = Date.UTC(termStart.getFullYear(), termStart.getMonth(), termStart.getDate());
  for (var i = 0; i < snapshots.length; i++) {
    var snapshotDay = Date.parse(snapshots[i].date + "T00:00:00Z");
    var daysSinceStart = (snapshotDay - startDay) / 86400000;
    var weekNum = Math.max(1, Math.floor(daysSinceStart / 7) + 1);
    weekMap[weekNum] = snapshots[i];
  }

  var periods = [];
  var weekNums = Object.keys(weekMap).map(Number).sort(function (a, b) { return a - b; });
  for (var w = 0; w < weekNums.length; w++) {
    var wn = weekNums[w];
    var snap = weekMap[wn];
    var weekStart = new Date(termStart);
    weekStart.setDate(termStart.getDate() + (wn - 1) * 7);
    periods.push({
      label: "Week " + wn,
      sublabel: formatShortDate_(weekStart),
      date: snap.date,
      courses: snap.courses
    });
  }
  return periods;
}

function groupHistoryMonthly_(snapshots) {
  var monthMap = {};
  var monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  for (var i = 0; i < snapshots.length; i++) {
    var d = new Date(snapshots[i].date + "T12:00:00");
    var key = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
    monthMap[key] = snapshots[i];
  }

  var periods = [];
  var keys = Object.keys(monthMap).sort();
  for (var k = 0; k < keys.length; k++) {
    var snap = monthMap[keys[k]];
    var d = new Date(snap.date + "T12:00:00");
    periods.push({
      label: monthNames[d.getMonth()] + " " + d.getFullYear(),
      date: snap.date,
      courses: snap.courses
    });
  }
  return periods;
}

function groupHistoryCustom_(snapshots, fromStr, toStr) {
  var from = fromStr ? new Date(fromStr + "T00:00:00") : new Date(0);
  var to = toStr ? new Date(toStr + "T23:59:59") : new Date();

  var filtered = [];
  for (var i = 0; i < snapshots.length; i++) {
    var d = new Date(snapshots[i].date + "T12:00:00");
    if (d >= from && d <= to) filtered.push(snapshots[i]);
  }
  return groupHistoryDaily_(filtered);
}

function addHistoryDeltas_(periods) {
  for (var p = 0; p < periods.length; p++) {
    var courses = periods[p].courses;
    if (!courses) continue;
    for (var c = 0; c < courses.length; c++) {
      var currentScore = parseGradeScore_(courses[c].grade);
      var prevScore = null;
      var currentKey = getGradeHistoryCourseKey_(courses[c]);

      if (p > 0 && periods[p - 1].courses) {
        for (var pc = 0; pc < periods[p - 1].courses.length; pc++) {
          if (getGradeHistoryCourseKey_(periods[p - 1].courses[pc]) === currentKey) {
            prevScore = parseGradeScore_(periods[p - 1].courses[pc].grade);
            break;
          }
        }
      }

      if (currentScore === null) {
        courses[c].delta = null;
        courses[c].direction = "none";
      } else if (prevScore === null) {
        courses[c].delta = null;
        courses[c].direction = "new";
      } else {
        var diff = currentScore - prevScore;
        courses[c].delta = Math.round(diff * 100) / 100;
        courses[c].direction = Math.abs(diff) < 0.05 ? "same" : (diff > 0 ? "up" : "down");
      }
    }
  }
}

function formatShortDate_(d) {
  var m = d.getMonth() + 1;
  var day = d.getDate();
  return (m < 10 ? "0" : "") + m + "/" + (day < 10 ? "0" : "") + day;
}

// dashboard-service.js

function buildCourseRecoveryPlan_(assignments, missingList, gradeScore, sectionId, assignmentGroupMap, feedbackMap) {
  var source = assignments || [];
  var missing = missingList || [];
  var now = new Date();
  var totalPossible = 0;
  var assignmentById = {};

  for (var i = 0; i < source.length; i++) {
    var assignment = source[i] || {};
    if (assignment.id !== null && typeof assignment.id !== "undefined") assignmentById[String(assignment.id)] = assignment;
    if (assignment.published === false || assignment.omit_from_final_grade || isExtraCreditAssignment(assignment)) continue;
    var points = Number(assignment.points_possible);
    if (isNaN(points) || points <= 0) continue;
    var dueAt = getEffectiveDueAt_(assignment, assignment.submission || null, sectionId);
    var dueTime = dueAt ? new Date(dueAt).getTime() : NaN;
    if (!isNaN(dueTime) && dueTime <= now.getTime()) totalPossible += points;
  }

  var candidates = [];
  for (var m = 0; m < missing.length; m++) {
    var entry = missing[m] || {};
    var raw = entry.assignmentId ? assignmentById[String(entry.assignmentId)] || {} : {};
    var pointsPossible = entry.pointsPossible !== null && typeof entry.pointsPossible !== "undefined"
      ? Number(entry.pointsPossible)
      : Number(raw.points_possible);
    if (isNaN(pointsPossible)) pointsPossible = 0;
    var unlockAt = entry.unlockAt || raw.unlock_at || null;
    var unlockTime = unlockAt ? new Date(unlockAt).getTime() : NaN;
    var lockAt = entry.lockAt || raw.lock_at || null;
    var lockTime = lockAt ? new Date(lockAt).getTime() : NaN;
    var available = (!unlockAt || isNaN(unlockTime) || unlockTime <= now.getTime()) &&
      (!lockAt || isNaN(lockTime) || lockTime > now.getTime());
    var onlineSubmittable = entry.onlineSubmittable !== false;
    var assignmentGroupId = entry.assignmentGroupId || raw.assignment_group_id || null;
    var group = assignmentGroupId && assignmentGroupMap ? assignmentGroupMap[String(assignmentGroupId)] || null : null;
    var estimatedImpact = totalPossible > 0 ? (pointsPossible * 0.8 / totalPossible) * 100 : null;
    candidates.push({
      assignmentId: entry.assignmentId || raw.id || "",
      name: entry.name || raw.name || "Untitled assignment",
      dueAt: entry.dueAt || null,
      pointsPossible: pointsPossible,
      unlockAt: unlockAt,
      lockAt: lockAt,
      available: available,
      availabilityReason: available ? "Available" : (unlockAt && !isNaN(unlockTime) && unlockTime > now.getTime() ? "Not yet available" : "Locked"),
      onlineSubmittable: onlineSubmittable,
      assignmentGroupId: assignmentGroupId,
      assignmentGroupName: group ? group.name : "",
      assignmentGroupWeight: group ? group.weight : null,
      hasFeedback: entry.assignmentId && feedbackMap && feedbackMap.hasOwnProperty(String(entry.assignmentId))
        ? feedbackMap[String(entry.assignmentId)]
        : entry.hasFeedback,
      estimatedImpact: estimatedImpact === null ? null : Math.round(estimatedImpact * 10) / 10
    });
  }
  candidates.sort(function (a, b) {
    if (a.available !== b.available) return a.available ? -1 : 1;
    if (a.onlineSubmittable !== b.onlineSubmittable) return a.onlineSubmittable ? -1 : 1;
    if (b.pointsPossible !== a.pointsPossible) return b.pointsPossible - a.pointsPossible;
    return String(b.dueAt || "").localeCompare(String(a.dueAt || ""));
  });

  var selected = [];
  for (var c = 0; c < candidates.length && selected.length < 3; c++) {
    if (candidates[c].available && candidates[c].onlineSubmittable) selected.push(candidates[c]);
  }
  var totalImpact = 0;
  for (var s = 0; s < selected.length; s++) totalImpact += Number(selected[s].estimatedImpact) || 0;
  var estimatedGrade = gradeScore === null || typeof gradeScore === "undefined" || totalPossible <= 0
    ? null
    : Math.min(100, Number(gradeScore) + totalImpact);

  return {
    candidates: candidates.slice(0, 10),
    selectedCount: selected.length,
    estimatedGradeAt80: estimatedGrade === null ? null : Math.round(estimatedGrade * 10) / 10,
    currentGrade: gradeScore,
    totalPossibleToDate: Math.round(totalPossible * 10) / 10,
    disclaimer: "Approximate points-based estimate; Canvas assignment-group weighting and instructor policies may change the result."
  };
}

function buildDashboardCourseHealth_(course) {
  var missing = Number(course.missing) || 0;
  var grade = course.gradeScore;
  var recoveryCandidates = course.recovery && course.recovery.candidates ? course.recovery.candidates : [];
  var recoverableCount = 0;
  for (var r = 0; r < recoveryCandidates.length; r++) {
    if (recoveryCandidates[r].available && recoveryCandidates[r].onlineSubmittable) recoverableCount++;
  }
  var status = "Monitor";
  var level = "monitor";
  if (course.dataIncomplete) {
    status = "Data needs review";
    level = "unknown";
  } else if (missing >= 3 || (grade !== null && grade < 60)) {
    status = recoverableCount > 0 ? "Critical but recoverable" : "Critical";
    level = "critical";
  } else if (missing > 0 || (grade !== null && grade < 75)) {
    status = recoverableCount > 0 ? "Behind but recoverable" : "Behind";
    level = "concern";
  } else if (grade !== null && grade >= 80) {
    status = "On track";
    level = "healthy";
  }

  var blocker = "No major blocker found";
  if (recoveryCandidates.length > 0) blocker = recoveryCandidates[0].name;
  else if (grade !== null && grade < 75) blocker = "Low current grade";
  var upcoming = course.upcomingList ? course.upcomingList.slice() : [];
  upcoming.sort(function (a, b) { return String(a.dueAt || "").localeCompare(String(b.dueAt || "")); });
  var nextDue = upcoming.length > 0 ? upcoming[0] : null;
  var lastActivityDays = null;
  if (course.lastActivityAt) {
    var activityTime = new Date(course.lastActivityAt).getTime();
    if (!isNaN(activityTime)) lastActivityDays = Math.max(0, Math.floor((new Date().getTime() - activityTime) / 86400000));
  }
  return {
    status: status,
    level: level,
    biggestBlocker: blocker,
    nextDue: nextDue,
    lastActivityDays: lastActivityDays
  };
}

function buildStudentRecoveryView_(courses) {
  var candidates = [];
  for (var i = 0; i < (courses || []).length; i++) {
    var course = courses[i];
    var source = course.recovery && course.recovery.candidates ? course.recovery.candidates : [];
    for (var c = 0; c < source.length; c++) {
      var item = {};
      for (var key in source[c]) if (source[c].hasOwnProperty(key)) item[key] = source[c][key];
      item.courseId = course.courseId;
      item.courseName = course.name;
      item.currentGrade = course.gradeScore;
      item.estimatedGradeAt80 = course.recovery.estimatedGradeAt80;
      candidates.push(item);
    }
  }
  candidates.sort(function (a, b) {
    if (a.available !== b.available) return a.available ? -1 : 1;
    if (a.onlineSubmittable !== b.onlineSubmittable) return a.onlineSubmittable ? -1 : 1;
    if ((b.estimatedImpact || 0) !== (a.estimatedImpact || 0)) return (b.estimatedImpact || 0) - (a.estimatedImpact || 0);
    return (b.pointsPossible || 0) - (a.pointsPossible || 0);
  });
  return {
    candidates: candidates.slice(0, 15),
    recoverableCount: candidates.filter(function (item) { return item.available && item.onlineSubmittable; }).length,
    disclaimer: "Recovery estimates are approximate and do not replace Canvas What-If Grades."
  };
}

function buildDashboardCoachSummary_(courses, trend) {
  var totalMissing = 0;
  var totalLate = 0;
  var worstGrade = null;
  var worstCourse = null;
  var incompleteCourses = 0;
  var latestActivityTime = NaN;
  var neverAccessedCourseCount = 0;
  var totalActivitySeconds = 0;
  for (var i = 0; i < (courses || []).length; i++) {
    var course = courses[i];
    totalMissing += Number(course.missing) || 0;
    totalLate += Number(course.late) || 0;
    var courseActivitySeconds = Number(course.totalActivitySeconds) || 0;
    totalActivitySeconds += courseActivitySeconds;
    var activityTime = course.lastActivityAt ? new Date(course.lastActivityAt).getTime() : NaN;
    if (isNaN(activityTime)) {
      if (courseActivitySeconds <= 0) neverAccessedCourseCount++;
    } else if (isNaN(latestActivityTime) || activityTime > latestActivityTime) {
      latestActivityTime = activityTime;
    }
    if (course.dataIncomplete) incompleteCourses++;
    if (course.gradeScore !== null && typeof course.gradeScore !== "undefined" && (worstGrade === null || course.gradeScore < worstGrade)) {
      worstGrade = course.gradeScore;
      worstCourse = course.name;
    }
  }
  var level = "stable";
  var status = "Stable";
  if (totalMissing >= 5 || (worstGrade !== null && worstGrade < 60)) { level = "critical"; status = "Critical"; }
  else if (totalMissing >= 3 || (worstGrade !== null && worstGrade < 70)) { level = "high"; status = "High priority"; }
  else if (totalMissing > 0 || (worstGrade !== null && worstGrade < 80)) { level = "concern"; status = "Needs attention"; }

  var mainIssue = "No major academic blocker found";
  if (totalMissing > 0) mainIssue = totalMissing + " missing assignment" + (totalMissing === 1 ? "" : "s") + " across current courses";
  else if (worstGrade !== null && worstGrade < 80) mainIssue = "Lowest grade is " + Math.round(worstGrade * 10) / 10 + "% in " + worstCourse;
  else if (incompleteCourses > 0) mainIssue = "Some Canvas assignment data is incomplete";

  var suggestedAction = "Review upcoming deadlines and reinforce the student's current plan.";
  if (totalMissing >= 3) suggestedAction = "Build a missing-work recovery plan starting with the highest-impact available assignments.";
  else if (worstGrade !== null && worstGrade < 70) suggestedAction = "Review " + worstCourse + " and coordinate with the instructor about recovery options.";
  else if (totalMissing > 0) suggestedAction = "Choose the most recoverable missing assignment and set a completion deadline.";
  if (incompleteCourses > 0) suggestedAction += " Verify incomplete Canvas data before making final decisions.";

  var recentTrend = trend || { available: false, label: "No recent grade trend available" };
  var daysSinceLastActivity = isNaN(latestActivityTime)
    ? null
    : Math.max(0, Math.floor((new Date().getTime() - latestActivityTime) / 86400000));
  var patternSignals = {
    missingCount: totalMissing,
    recentLateCount: totalLate,
    worstGrade: worstGrade,
    daysSinceLastActivity: daysSinceLastActivity,
    neverAccessedCourseCount: neverAccessedCourseCount,
    totalActivitySeconds: totalActivitySeconds,
    gradeDelta: recentTrend.available ? Number(recentTrend.delta) || 0 : 0,
    gradeDrop: recentTrend.available && Number(recentTrend.delta) < 0 ? Math.abs(Number(recentTrend.delta)) : 0,
    strugglingWhileActive: worstGrade !== null && worstGrade < 70 && daysSinceLastActivity !== null &&
      daysSinceLastActivity <= 3 && totalActivitySeconds >= 7200,
    activeWithMissingWork: totalMissing > 0 && daysSinceLastActivity !== null && daysSinceLastActivity <= 3
  };

  return {
    status: status,
    level: level,
    mainIssue: mainIssue,
    recentTrend: recentTrend,
    suggestedAction: suggestedAction,
    totalMissing: totalMissing,
    totalLate: totalLate,
    worstGrade: worstGrade,
    worstCourse: worstCourse,
    incompleteCourseCount: incompleteCourses,
    studentPattern: isDeploymentFeatureEnabled_("studentPatterns")
      ? classifyStudentPattern_(patternSignals)
      : null,
    recoveringPattern: isDeploymentFeatureEnabled_("studentPatterns")
      ? getStudentPatternDefinition_("recovering")
      : null
  };
}

// date-utils.js

function getCurrentWeekRange_(date) {
  var base = date ? new Date(date.getTime()) : new Date();
  var daysSinceMonday = (base.getDay() + 6) % 7;

  var start = new Date(base.getTime());
  start.setDate(base.getDate() - daysSinceMonday);
  start.setHours(0, 0, 0, 0);

  var end = new Date(start.getTime());
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);

  return {
    start: start,
    end: end
  };
}

function getTermWeekRanges_(currentTerm, maxWeeks) {
  var term = currentTerm || {};
  var startValue = term.start_at || term.startAt || null;
  var endValue = term.end_at || term.endAt || null;
  var start = startValue ? new Date(startValue) : new Date(NaN);
  var end = endValue ? new Date(endValue) : new Date(NaN);
  if (isNaN(start.getTime())) return [];

  var limit = Math.max(1, Math.min(52, Number(maxWeeks) || 24));
  if (isNaN(end.getTime()) || end.getTime() < start.getTime()) {
    end = new Date(start.getTime());
    end.setDate(start.getDate() + (limit * 7) - 1);
    end.setHours(23, 59, 59, 999);
  }

  var ranges = [];
  for (var weekNumber = 1; weekNumber <= limit; weekNumber++) {
    var weekStart = new Date(start.getTime());
    weekStart.setDate(start.getDate() + ((weekNumber - 1) * 7));
    if (weekStart.getTime() > end.getTime()) break;
    var weekEnd = new Date(weekStart.getTime());
    weekEnd.setDate(weekStart.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);
    if (weekEnd.getTime() > end.getTime()) weekEnd = new Date(end.getTime());
    ranges.push({
      weekNumber: weekNumber,
      startAt: weekStart.toISOString(),
      endAt: weekEnd.toISOString()
    });
  }
  return ranges;
}

function formatDateInputValue_(date) {
  const pad = value => String(value).padStart(2, "0");
  return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
}

function getReportingTermIntervalRange_(term, fromDateStr, untilDateStr) {
  var defaultInterval = getReportingTermDefaultInterval_(term);
  var intervalStart = fromDateStr ? new Date(fromDateStr + "T00:00:00") : defaultInterval.start;
  var intervalEnd = untilDateStr ? new Date(untilDateStr + "T23:59:59") : defaultInterval.end;
  var termStart = term && term.start_at ? parseCanvasDateValue_(term.start_at) : null;
  var termEnd = term && term.end_at ? parseCanvasDateValue_(term.end_at) : null;

  if (!intervalStart || isNaN(intervalStart.getTime())) intervalStart = defaultInterval.start;
  if (!intervalEnd || isNaN(intervalEnd.getTime())) intervalEnd = defaultInterval.end;

  if (termStart && !isNaN(termStart.getTime())) {
    termStart.setHours(0, 0, 0, 0);
    if (intervalStart < termStart) intervalStart = new Date(termStart.getTime());
  }
  if (termEnd && !isNaN(termEnd.getTime())) {
    termEnd.setHours(23, 59, 59, 999);
    if (intervalEnd > termEnd) intervalEnd = new Date(termEnd.getTime());
  }

  if (intervalStart > intervalEnd) {
    intervalStart = defaultInterval.start;
    intervalEnd = defaultInterval.end;
  }

  return {
    start: intervalStart,
    end: intervalEnd,
    from: formatDateInputValue_(intervalStart),
    until: formatDateInputValue_(intervalEnd)
  };
}

function getReportingTermDefaultInterval_(term) {
  var today = new Date();
  var base = today;
  var termStart = term && term.start_at ? parseCanvasDateValue_(term.start_at) : null;
  var termEnd = term && term.end_at ? parseCanvasDateValue_(term.end_at) : null;

  if (termStart && !isNaN(termStart.getTime()) && today < termStart) {
    base = termStart;
  }
  if (termEnd && !isNaN(termEnd.getTime()) && today > termEnd) {
    base = termEnd;
  }

  var range = getCurrentWeekRange_(base);

  if (termStart && !isNaN(termStart.getTime())) {
    termStart.setHours(0, 0, 0, 0);
    if (range.start < termStart) range.start = new Date(termStart.getTime());
  }
  if (termEnd && !isNaN(termEnd.getTime())) {
    termEnd.setHours(23, 59, 59, 999);
    if (range.end > termEnd) range.end = new Date(termEnd.getTime());
  }

  return range;
}

// risk-list-service.js

function calculateTransparentRisk_(input) {
  if (input && input.riskDataAvailable === false) {
    return {
      score: null,
      priorityScore: null,
      level: "unavailable",
      reasons: input.unavailableReasons || ["Risk data unavailable"],
      components: {}
    };
  }

  var source = input || {};
  var gradeDataAvailable = inferRiskGradeDataAvailable_(source);
  if (!hasMeaningfulRiskEvidence_(source, gradeDataAvailable)) {
    return {
      score: null,
      priorityScore: null,
      level: "unavailable",
      reasons: ["Not enough graded or activity data to calculate risk"],
      components: {}
    };
  }

  var reasons = [];
  var worstGrade = riskNumberOrNull_(source.worstGrade);
  var averageGrade = riskNumberOrNull_(source.averageGrade);
  var missingCount = Math.max(0, riskNumberOrZero_(source.missingCount));
  var recentLateCount = Math.max(0, riskNumberOrZero_(source.recentLateCount));
  var gradeDrop = Math.max(0, riskNumberOrZero_(source.averageGradeDrop7Day));
  var daysInactive = riskNumberOrNull_(source.daysSinceLastActivity);
  var neverAccessed = Math.max(0, riskNumberOrZero_(source.neverAccessedCourseCount));
  var components = {
    lowestGrade: gradeDataAvailable && worstGrade !== null && worstGrade < 80
      ? 25 * clampRiskRatio_((80 - worstGrade) / 80)
      : 0,
    averageGrade: gradeDataAvailable && averageGrade !== null && averageGrade < 85
      ? 10 * clampRiskRatio_((85 - averageGrade) / 85)
      : 0,
    missingWork: missingCount > 0 ? Math.min(30, 5.6 * Math.log(1 + missingCount)) : 0,
    recentLate: recentLateCount > 0 ? Math.min(8, 3 * Math.log(1 + recentLateCount)) : 0,
    gradeDrop: gradeDrop > 0 ? 7 * (1 - Math.exp(-gradeDrop / 5)) : 0,
    inactivity: daysInactive !== null && daysInactive >= 4
      ? 12 * (1 - Math.exp(-(daysInactive - 3) / 7))
      : 0,
    neverAccessed: neverAccessed > 0 ? 8 * (1 - Math.exp(-neverAccessed / 2)) : 0
  };

  if (components.lowestGrade > 0) reasons.push("Lowest grade " + worstGrade.toFixed(1) + "%");
  if (components.averageGrade > 0) reasons.push("Average grade " + averageGrade.toFixed(1) + "%");
  if (missingCount > 0) reasons.push(missingCount + " missing assignment" + (missingCount === 1 ? "" : "s"));
  if (recentLateCount > 0) reasons.push(recentLateCount + " late in last 7 days");
  if (gradeDrop > 0) reasons.push("Grade down " + gradeDrop.toFixed(1) + " pts");
  if (daysInactive !== null && daysInactive >= 4) reasons.push("No Canvas activity for " + daysInactive + " days");
  if (neverAccessed > 0) reasons.push(neverAccessed + " course" + (neverAccessed === 1 ? "" : "s") + " never accessed");
  if (source.strugglingWhileActive) reasons.push("Active recently but grade remains low");
  if (source.activeWithMissingWork) reasons.push("Active recently but still has missing work");
  if (source.assignmentDataIncomplete) reasons.push("Some assignment data incomplete");
  if (reasons.length === 0) reasons.push("No major risk signals");

  var componentNames = Object.keys(components);
  var rawScore = 0;
  for (var c = 0; c < componentNames.length; c++) {
    var componentName = componentNames[c];
    rawScore += components[componentName];
    components[componentName] = roundRiskValue_(components[componentName], 1);
  }
  var priorityScore = roundRiskValue_(Math.max(1, Math.min(100, rawScore)), 4);
  var finalScore = roundRiskValue_(priorityScore, 1);
  return {
    score: finalScore,
    priorityScore: priorityScore,
    level: getRiskLevel_(finalScore),
    reasons: reasons.slice(0, 4),
    components: components
  };
}

function inferRiskGradeDataAvailable_(input) {
  var source = input || {};
  if (typeof source.gradeDataAvailable === "boolean") return source.gradeDataAvailable;
  if (riskNumberOrZero_(source.gradedAssignmentCount) > 0) return true;

  var averageGrade = riskNumberOrNull_(source.averageGrade);
  var worstGrade = riskNumberOrNull_(source.worstGrade);
  if (averageGrade === null && worstGrade === null) return false;
  if ((averageGrade !== null && averageGrade !== 0) || (worstGrade !== null && worstGrade !== 0)) return true;

  return riskNumberOrZero_(source.missingCount) > 0 ||
    riskNumberOrZero_(source.recentLateCount) > 0 ||
    riskNumberOrZero_(source.averageGradeDrop7Day) > 0 ||
    riskNumberOrZero_(source.totalActivitySeconds) > 0 ||
    riskNumberOrNull_(source.daysSinceLastActivity) !== null;
}

function hasMeaningfulRiskEvidence_(input, gradeDataAvailable) {
  var source = input || {};
  if (gradeDataAvailable) return true;
  if (riskNumberOrZero_(source.missingCount) > 0) return true;
  if (riskNumberOrZero_(source.recentLateCount) > 0) return true;
  if (riskNumberOrZero_(source.averageGradeDrop7Day) > 0) return true;
  if (riskNumberOrZero_(source.neverAccessedCourseCount) > 0) return true;
  var daysInactive = riskNumberOrNull_(source.daysSinceLastActivity);
  return daysInactive !== null && daysInactive >= 4;
}

function riskNumberOrNull_(value) {
  if (value === null || value === "" || typeof value === "undefined") return null;
  var parsed = Number(value);
  return isFinite(parsed) ? parsed : null;
}

function riskNumberOrZero_(value) {
  var parsed = riskNumberOrNull_(value);
  return parsed === null ? 0 : parsed;
}

function clampRiskRatio_(value) {
  return Math.max(0, Math.min(1, Number(value) || 0));
}

function roundRiskValue_(value, decimalPlaces) {
  var factor = Math.pow(10, decimalPlaces || 0);
  return Math.round((Number(value) || 0) * factor) / factor;
}

function compareRiskListRows_(a, b) {
  var aUnavailable = !a || a.riskDataAvailable === false || a.riskLevel === "unavailable" || a.riskScore === null;
  var bUnavailable = !b || b.riskDataAvailable === false || b.riskLevel === "unavailable" || b.riskScore === null;
  if (aUnavailable !== bUnavailable) return aUnavailable ? 1 : -1;

  var aPriority = riskNumberOrNull_(a && a.riskPriorityScore);
  var bPriority = riskNumberOrNull_(b && b.riskPriorityScore);
  if (aPriority === null) aPriority = riskNumberOrZero_(a && a.riskScore);
  if (bPriority === null) bPriority = riskNumberOrZero_(b && b.riskScore);
  if (bPriority !== aPriority) return bPriority - aPriority;

  var aMetrics = a && a.metrics ? a.metrics : {};
  var bMetrics = b && b.metrics ? b.metrics : {};
  var aMissing = riskNumberOrZero_(aMetrics.missingCount);
  var bMissing = riskNumberOrZero_(bMetrics.missingCount);
  if (bMissing !== aMissing) return bMissing - aMissing;

  var aWorst = riskNumberOrNull_(aMetrics.worstGrade);
  var bWorst = riskNumberOrNull_(bMetrics.worstGrade);
  if (aWorst !== bWorst) {
    if (aWorst === null) return 1;
    if (bWorst === null) return -1;
    return aWorst - bWorst;
  }

  var aDrop = riskNumberOrZero_(aMetrics.averageGradeDrop7Day);
  var bDrop = riskNumberOrZero_(bMetrics.averageGradeDrop7Day);
  if (bDrop !== aDrop) return bDrop - aDrop;

  var aInactive = riskNumberOrNull_(aMetrics.daysSinceLastActivity);
  var bInactive = riskNumberOrNull_(bMetrics.daysSinceLastActivity);
  if (aInactive !== bInactive) {
    if (aInactive === null) return 1;
    if (bInactive === null) return -1;
    return bInactive - aInactive;
  }
  return String(a && a.studentName || "").localeCompare(String(b && b.studentName || ""));
}

function decorateRiskListRows_(rows) {
  rows.sort(compareRiskListRows_);

  var total = rows.length;
  var availableTotal = 0;
  for (var t = 0; t < total; t++) {
    if (rows[t].isPersonalOnly !== true &&
      !(rows[t].riskDataAvailable === false || rows[t].riskLevel === "unavailable" || rows[t].riskScore === null)) {
      availableTotal++;
    }
  }

  var previousPriorityScore = null;
  var rank = 0;
  var rankedCount = 0;
  for (var i = 0; i < total; i++) {
    var row = rows[i];
    if (row.riskDataAvailable === false || row.riskLevel === "unavailable" || row.riskScore === null) {
      row.riskRank = null;
      row.riskPercentile = null;
      row.riskLevel = "unavailable";
      row.riskLabel = "Unavailable";
      row.trendLevel = "unavailable";
      continue;
    }

    if (row.isPersonalOnly === true) {
      row.riskRank = null;
      row.riskPercentile = null;
      row.riskLevel = getRiskLevel_(row.riskScore);
      row.riskLabel = getRiskLabel_(row.riskLevel);
      row.trendLevel = getRiskTrendLevel_(row.trend7Day || 0);
      continue;
    }

    rankedCount++;
    var priorityScore = riskNumberOrNull_(row.riskPriorityScore);
    if (priorityScore === null) priorityScore = row.riskScore;
    if (previousPriorityScore === null || priorityScore !== previousPriorityScore) {
      rank = rankedCount;
      previousPriorityScore = priorityScore;
    }
    var percentile = availableTotal <= 1 ? 100 : Math.round(100 - ((rank - 1) * 100 / (availableTotal - 1)));
    row.riskRank = rank;
    row.riskPercentile = percentile;
    row.riskLevel = getRiskLevel_(row.riskScore, percentile);
    row.riskLabel = getRiskLabel_(row.riskLevel);
    row.trendLevel = getRiskTrendLevel_(row.trend7Day || 0);
  }
}

function normalizeRiskScore_(score) {
  if (score === null || typeof score === "undefined" || score === "") return null;
  var s = parseFloat(score);
  if (isNaN(s)) return null;
  return roundRiskValue_(Math.max(1, Math.min(100, s)), 1);
}

function getRiskLevel_(score, percentile) {
  var s = normalizeRiskScore_(score);
  if (s === null) return "unavailable";
  var p = parseInt(percentile, 10);
  if (isNaN(p)) p = 0;

  if (s >= 70 || (p >= 95 && s >= 35)) return "critical";
  if (s >= 50 || (p >= 80 && s >= 25)) return "high";
  if (s >= 30 || (p >= 55 && s >= 16)) return "concern";
  if (s >= 12 || (p >= 30 && s >= 8)) return "monitor";
  return "healthy";
}

function getRiskLabel_(level) {
  if (level === "unavailable") return "Unavailable";
  if (level === "critical") return "Critical";
  if (level === "high") return "High Risk";
  if (level === "concern") return "Concern";
  if (level === "monitor") return "Monitor";
  return "Healthy";
}

function getRiskTrendLevel_(trend) {
  var t = parseFloat(trend);
  if (isNaN(t)) t = 0;
  if (t >= 8) return "worsening";
  if (t >= 3) return "rising";
  if (t <= -8) return "improving";
  if (t <= -3) return "easing";
  return "steady";
}

// =========================================================================
// Student coaching patterns
// Converts academic and engagement signals into one human-readable pattern.
// The pattern is a coaching aid, not a diagnosis or an official Canvas score.
// =========================================================================

var STUDENT_PATTERN_DEFINITIONS = {
  disconnected: {
    label: "Disconnected",
    description: "Recent Canvas activity has stopped while academic risk is building.",
    coachingApproach: "Start with access or life barriers, then agree on one small re-entry step."
  },
  trying_but_stuck: {
    label: "Trying but stuck",
    description: "The student is active, but effort is not yet translating into academic progress.",
    coachingApproach: "Validate the effort, locate the point of confusion, and connect the student with targeted academic help."
  },
  procrastinating: {
    label: "Procrastinating",
    description: "Work is clustering near or after deadlines instead of following a steady plan.",
    coachingApproach: "Build an earlier-start routine with one concrete checkpoint before the next deadline."
  },
  confused_navigation: {
    label: "Confused by navigation",
    description: "Canvas content is being revisited without the expected submission or module progress.",
    coachingApproach: "Walk through the course path together and identify the exact next required submission."
  },
  grade_shock: {
    label: "Grade shock",
    description: "A recent grade drop may have changed the student's confidence or course outlook.",
    coachingApproach: "Debrief the recent grade change and build a recovery plan before the next graded item."
  },
  recovering: {
    label: "Recovering",
    description: "Risk or grades are improving after a recorded coaching intervention.",
    coachingApproach: "Reinforce what changed, protect the new routine, and schedule the next follow-up."
  },
  stable: {
    label: "Stable",
    description: "Current signals do not show a meaningful coaching risk pattern.",
    coachingApproach: "Acknowledge the progress and maintain the current plan; no urgent intervention is needed."
  }
};

function getStudentPatternDefinition_(key) {
  var normalizedKey = STUDENT_PATTERN_DEFINITIONS[key] ? key : "stable";
  var definition = STUDENT_PATTERN_DEFINITIONS[normalizedKey];
  return {
    key: normalizedKey,
    label: definition.label,
    description: definition.description,
    coachingApproach: definition.coachingApproach,
    evidence: []
  };
}

function studentPatternHasNumber_(value) {
  return value !== null && value !== "" && typeof value !== "undefined" && !isNaN(Number(value));
}

function studentPatternNumber_(value, fallback) {
  return studentPatternHasNumber_(value) ? Number(value) : fallback;
}

function addStudentPatternEvidence_(target, text) {
  if (!text || target.length >= 3) return;
  for (var i = 0; i < target.length; i++) if (target[i] === text) return;
  target.push(text);
}

function makeStudentPattern_(key, evidence) {
  var pattern = getStudentPatternDefinition_(key);
  var source = evidence || [];
  for (var i = 0; i < source.length; i++) addStudentPatternEvidence_(pattern.evidence, source[i]);
  return pattern;
}

function classifyStudentPattern_(signals) {
  var source = signals || {};
  var missing = Math.max(0, studentPatternNumber_(source.missingCount, 0));
  var late = Math.max(0, studentPatternNumber_(source.recentLateCount, 0));
  var worstGrade = studentPatternNumber_(source.worstGrade, null);
  var daysInactive = studentPatternNumber_(source.daysSinceLastActivity, null);
  var neverAccessed = Math.max(0, studentPatternNumber_(source.neverAccessedCourseCount, 0));
  var totalActivitySeconds = Math.max(0, studentPatternNumber_(source.totalActivitySeconds, 0));
  var gradeDrop = Math.max(0, studentPatternNumber_(source.gradeDrop, studentPatternNumber_(source.averageGradeDrop7Day, 0)));
  var gradeDelta = studentPatternNumber_(source.gradeDelta, 0);
  var riskTrend = studentPatternNumber_(source.riskTrend, studentPatternNumber_(source.trend7Day, null));
  var riskScore = studentPatternNumber_(source.riskScore, null);
  var repeatedViews = Math.max(0, studentPatternNumber_(source.repeatedViews, 0));
  var viewedNotSubmitted = Math.max(0, studentPatternNumber_(source.viewedNotSubmittedCount, 0));
  var navigationViews = Math.max(0, studentPatternNumber_(source.navigationViewCount, 0));
  var submissionCount = studentPatternNumber_(source.submissionCount, null);
  var lastMinuteRate = studentPatternNumber_(source.lastMinuteRate, null);
  var eligibleSubmissions = Math.max(0, studentPatternNumber_(source.eligibleSubmissionCount, 0));
  var lateMissingStreak = Math.max(0, studentPatternNumber_(source.lateMissingStreak, 0));
  var hasIntervention = source.hasIntervention === true;
  var lowGrade = worstGrade !== null && worstGrade < 70;
  var recentlyActive = daysInactive !== null && daysInactive <= 3;
  var inactive = daysInactive !== null && daysInactive >= 7;

  if (hasIntervention && ((riskTrend !== null && riskTrend <= -3) || gradeDelta >= 3)) {
    var recoveryEvidence = [];
    if (riskTrend !== null && riskTrend <= -3) addStudentPatternEvidence_(recoveryEvidence, "Risk improved " + Math.abs(Math.round(riskTrend)) + " points");
    if (gradeDelta >= 3) addStudentPatternEvidence_(recoveryEvidence, "Average grade improved " + Math.round(gradeDelta * 10) / 10 + " points");
    addStudentPatternEvidence_(recoveryEvidence, "Coaching intervention recorded");
    return makeStudentPattern_("recovering", recoveryEvidence);
  }

  if (gradeDrop >= 5) {
    return makeStudentPattern_("grade_shock", ["Average grade dropped " + Math.round(gradeDrop * 10) / 10 + " points recently"]);
  }

  if ((inactive && (missing > 0 || lowGrade)) || (neverAccessed > 0 && missing > 0 && lowGrade)) {
    var disconnectedEvidence = [];
    if (daysInactive !== null) addStudentPatternEvidence_(disconnectedEvidence, "No meaningful activity for " + Math.round(daysInactive) + " days");
    if (neverAccessed > 0) addStudentPatternEvidence_(disconnectedEvidence, neverAccessed + " course" + (neverAccessed === 1 ? "" : "s") + " never accessed");
    if (missing > 0) addStudentPatternEvidence_(disconnectedEvidence, missing + " missing assignment" + (missing === 1 ? "" : "s"));
    if (lowGrade) addStudentPatternEvidence_(disconnectedEvidence, "Lowest grade " + Math.round(worstGrade * 10) / 10 + "%");
    return makeStudentPattern_("disconnected", disconnectedEvidence);
  }

  var navigationPattern = (repeatedViews >= 3 && viewedNotSubmitted > 0) ||
    viewedNotSubmitted >= 2 ||
    (navigationViews >= 8 && submissionCount !== null && submissionCount === 0);
  if (navigationPattern) {
    var navigationEvidence = [];
    if (repeatedViews >= 3) addStudentPatternEvidence_(navigationEvidence, repeatedViews + " repeated views of an incomplete required item");
    if (viewedNotSubmitted > 0) addStudentPatternEvidence_(navigationEvidence, viewedNotSubmitted + " viewed but unsubmitted assignment" + (viewedNotSubmitted === 1 ? "" : "s"));
    if (navigationViews >= 8 && submissionCount === 0) addStudentPatternEvidence_(navigationEvidence, navigationViews + " recent content views with no eligible submissions");
    return makeStudentPattern_("confused_navigation", navigationEvidence);
  }

  if (source.strugglingWhileActive === true || (lowGrade && (recentlyActive || totalActivitySeconds >= 7200 || repeatedViews >= 3))) {
    var stuckEvidence = [];
    if (recentlyActive) {
      var roundedActiveDays = Math.round(daysInactive);
      addStudentPatternEvidence_(stuckEvidence, roundedActiveDays < 1 ? "Active today" : "Active within the last " + roundedActiveDays + " day" + (roundedActiveDays === 1 ? "" : "s"));
    }
    if (totalActivitySeconds >= 7200) addStudentPatternEvidence_(stuckEvidence, Math.round(totalActivitySeconds / 3600 * 10) / 10 + " cumulative activity hours");
    if (lowGrade) addStudentPatternEvidence_(stuckEvidence, "Lowest grade " + Math.round(worstGrade * 10) / 10 + "%");
    if (repeatedViews >= 3) addStudentPatternEvidence_(stuckEvidence, "Repeated views suggest a friction point");
    return makeStudentPattern_("trying_but_stuck", stuckEvidence);
  }

  var lastMinutePattern = eligibleSubmissions >= 3 && lastMinuteRate !== null && lastMinuteRate >= 50;
  if (lastMinutePattern || lateMissingStreak >= 2 || late >= 2 ||
      (source.activeWithMissingWork === true && missing >= 2) || missing > 0) {
    var procrastinationEvidence = [];
    if (lastMinutePattern) addStudentPatternEvidence_(procrastinationEvidence, Math.round(lastMinuteRate) + "% of recent submissions were within 24 hours of the deadline");
    if (lateMissingStreak >= 2) addStudentPatternEvidence_(procrastinationEvidence, lateMissingStreak + " late or missing assignments in a row");
    if (late > 0) addStudentPatternEvidence_(procrastinationEvidence, late + " recent late assignment" + (late === 1 ? "" : "s"));
    if (missing > 0) addStudentPatternEvidence_(procrastinationEvidence, missing + " missing assignment" + (missing === 1 ? "" : "s"));
    return makeStudentPattern_("procrastinating", procrastinationEvidence);
  }

  if (lowGrade) {
    return makeStudentPattern_("trying_but_stuck", ["Lowest grade " + Math.round(worstGrade * 10) / 10 + "%"]);
  }

  var stableEvidence = [];
  if (riskScore !== null && riskScore < 12) addStudentPatternEvidence_(stableEvidence, "Low current risk score");
  if (missing === 0) addStudentPatternEvidence_(stableEvidence, "No missing assignments found");
  if (worstGrade !== null && worstGrade >= 80) addStudentPatternEvidence_(stableEvidence, "All reported grades are at least 80%");
  return makeStudentPattern_("stable", stableEvidence);
}

// The interval audit includes only work due inside the chosen window.
function auditCourse(course, assignments, intervalStart, intervalEnd) {
  var onTimeList = [];
  var lateList = [];
  var missingList = [];
  var upcomingList = [];
  var submissionsIncompleteAudit = assignments && assignments.fetchIncomplete;

  for (var i = 0; i < assignments.length; i++) {
    var assign = assignments[i];

    // Ghost filter
    if (isGhostAssignment(assign)) continue;
    if (assign.published === false) continue;
    var dueAt = getEffectiveDueAt_(assign, assign.submission || null, course.id);
    if (!dueAt) continue;

    var requiresOnlineSubmission = assign.submission_types &&
      assign.submission_types.indexOf("none") === -1 &&
      assign.submission_types.indexOf("on_paper") === -1 &&
      assign.submission_types.indexOf("not_graded") === -1;
    if (!requiresOnlineSubmission) continue;

    var dueDate = new Date(dueAt);
    if (isNaN(dueDate.getTime())) continue;
    if (dueDate <= intervalStart || dueDate > intervalEnd) continue;
    if (submissionsIncompleteAudit) continue;

    var sub = assign.submission || null;
    var timing = classifySubmissionTiming_(assign, sub, dueDate, assign.canvasMissing === true);
    if (timing === "excused") continue;

    var isExtraCredit = isExtraCreditAssignment(assign);
    if (isExtraCredit && timing !== "onTime") continue;
    var hasStudentSubmission = hasStudentSubmissionEvidence_(sub);
    var hasGrade = hasSubmissionGradeEvidence_(sub);

    var entry = {
      name: assign.name || "Untitled Assignment",
      dueAt: dueAt,
      submittedAt: sub && sub.submitted_at ? sub.submitted_at : null,
      submissionGrade: formatAssignmentSubmissionGrade_(assign, sub),
      hasStudentSubmission: hasStudentSubmission,
      hasGrade: hasGrade,
      gradedWithoutSubmission: hasGrade && !hasStudentSubmission,
      status: timing
    };

    if (timing === "onTime") {
      onTimeList.push(entry);
    } else if (timing === "late") {
      lateList.push(entry);
    } else if (timing === "pending") {
      upcomingList.push(entry);
    } else {
      missingList.push(entry);
    }
  }

  if (onTimeList.length > 0 || lateList.length > 0 || missingList.length > 0 || upcomingList.length > 0 || submissionsIncompleteAudit) {
    return {
      courseName: course.name,
      courseId: course.id,
      onTime: onTimeList,
      late: lateList,
      missing: missingList,
      upcoming: sortAssignmentEntriesByDueDate_(upcomingList),
      onTimeCount: onTimeList.length,
      lateCount: lateList.length,
      missingCount: missingList.length,
      upcomingCount: upcomingList.length,
      submissionsIncomplete: submissionsIncompleteAudit
    };
  }
  return null;
}
