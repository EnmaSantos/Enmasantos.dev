// All data below is fictional. IDs are stable so personal demo changes survive a reload.
const CoachDatabase = (() => {
  const names = [
    "Maya Rivera", "Jordan Lee", "Alex Kim", "Sam Patel", "Eli Brooks",
    "Nina Flores", "Owen Reed", "Lila Hart", "Noor Khan", "Isa Cruz",
    "Drew Bell", "Cora Silva", "Aria Stone", "Kai Chen", "Tess Morgan",
    "Iris Park", "Leo Costa", "Naomi West", "Remy Scott", "Ada Fischer"
  ];
  // Five subject areas, each with twelve courses and its own sequence of weekly tasks.
  const catalog = [
    {
      names: ["Cell Biology", "Marine Ecology", "Organic Chemistry", "Astronomy", "Physics",
        "Earth Systems", "Environmental Science", "Human Anatomy", "Genetics", "Botany", "Geology", "Microbiology"],
      work: ["Lab notebook", "Observation log", "Experiment design", "Results analysis", "Field report", "Lab practical"]
    }, {
      names: ["Data Analysis", "Discrete Mathematics", "Statistics", "Calculus", "Geometry",
        "Linear Algebra", "Probability", "Quantitative Reasoning", "Applied Algebra", "Modeling", "Numerical Methods", "Trigonometry"],
      work: ["Problem set", "Practice quiz", "Model comparison", "Data lab", "Worked examples", "Methods review"]
    }, {
      names: ["Academic Writing", "World Literature", "Public Speaking", "Spanish", "Storytelling",
        "Ethics", "History", "Poetry", "Journalism", "Linguistics", "Rhetoric", "Media Studies"],
      work: ["Reading response", "Source analysis", "Essay outline", "First draft", "Peer review", "Final revision"]
    }, {
      names: ["Web Development", "Networks", "Product Design", "Mobile Computing", "Digital Photography",
        "Databases", "Interaction Design", "Computer Graphics", "Robotics", "Computing Fundamentals", "Software Testing", "Digital Media"],
      work: ["Design brief", "Prototype", "Project milestone", "Test plan", "Usability study", "Project demo"]
    }, {
      names: ["Financial Accounting", "Project Management", "Behavioral Economics", "Entrepreneurship",
        "Marketing", "Business Law", "Supply Chains", "Organizational Behavior", "Finance", "Operations", "Public Policy", "Leadership"],
      work: ["Case reading", "Team proposal", "Scenario analysis", "Decision memo", "Group presentation", "Reflection"]
    }
  ];

  function day(base, offset, hour = 0) {
    const date = new Date(base);
    date.setDate(date.getDate() + offset);
    date.setHours(hour, 0, 0, 0);
    return date;
  }

  // Sample grades arrive on the hour. Refresh across new submissions, deadlines and time zones.
  function revision(today) {
    const atDeadline = today.getHours() === 20 &&
      !today.getMinutes() && !today.getSeconds() && !today.getMilliseconds();
    return [formatDateInputValue_(today), today.getHours(), today.getTimezoneOffset(), atDeadline].join("/");
  }

  function seed(today) {
    const start = day(getCurrentWeekRange_(today).start, -63);
    const end = day(start, 83, 23);
    const term = { id: "sample", name: "Demo term", start_at: start.toISOString(), end_at: end.toISOString() };
    const students = names.map((name, i) => ({
      id: String(900000001 + i), canvasId: "demo-" + (i + 1), name, coach: i % 4
    }));
    const courses = [];
    const enrollments = [];
    const assignments = [];
    const submissions = [];
    const reviews = [];
    const days = Math.round((day(today, 0) - start) / 86400000);

    catalog.forEach((area, subject) => {
      area.names.forEach((name, index) => {
        const id = subject * 12 + index + 1;
        courses.push({ id, name, online: id % 3 === 1 || id % 5 === 0 });
        for (let week = 0; week < 12; week++) {
          for (let slot = 0; slot < 2; slot++) {
            const number = 2 * week + slot;
            const offset = 7 * week + (slot ? 4 : 0) + (id + week) % 3;
            const title = area.work[number % area.work.length];
            assignments.push({
              id: id + "-" + number, courseId: id, number, name: title + " · Week " + (week + 1),
              published: true, submission_types: [number === 6 ? "external_tool" : "online_upload"],
              due_at: day(start, offset, 20).toISOString(), points_possible: [20, 50, 25, 100][(id + number) % 4],
              lock_at: day(start, offset + 14, 23).toISOString()
            });
          }
        }
      });
    });

    students.forEach((student, i) => {
      // All 60 courses are used. Each student takes one course per subject area.
      const schedule = catalog.map((area, subject) =>
        12 * subject + (i * [1, 5, 7, 11, 1][subject] + Math.floor(i / 12) * subject) % 12 + 1);
      schedule.forEach((courseId, subject) => {
        const enrollment = { id: student.id + "/" + courseId, studentId: student.id, courseId };
        enrollments.push(enrollment);
        const profile = (i * 7 + subject * 3 + 2) % 10;
        for (const task of assignments.filter(item => item.courseId === courseId)) {
          const n = task.number;
          const key = (i * 19 + courseId * 13 + n * 7) % 31;
          const due = new Date(task.due_at);
          const record = { id: student.id + "/" + task.id, studentId: student.id, assignmentId: task.id };
          if (n === 11 && profile === 3) record.cached_due_date = day(due, 2, 20).toISOString();
          const deadline = new Date(record.cached_due_date || due);
          const missing = (profile < 6 && (key < 6 - profile || (n === 16 && profile < 3)));
          const late = key % 5 === 0 && profile < 8;
          const submitted = new Date(deadline.getTime() + (late ? 4 : -(key + 2)) * 3600000);
          if (n === 9 && profile === 4) {
            record.excused = true;
          } else if (missing && deadline < today) {
            record.missing = true;
            record.score = 0;
          } else if (!missing && submitted <= today && (!late || deadline < today)) {
            const pct = Math.min(100, 68 + 3 * profile + key % 13 - (late ? 7 : 0));
            record.score = Math.round(task.points_possible * pct / 100);
            record.graded_at = submitted.toISOString();
            if (n !== 6) {
              record.submitted_at = submitted.toISOString();
              record.late = late;
              record.attempt = 1;
            }
          }
          submissions.push(record);
        }
      });
      for (let week = 8; week <= 10; week++) {
        const course = courses[schedule[(week + i) % 5] - 1];
        const task = assignments.find(item => item.courseId === course.id && item.number === 2 * (week - 1));
        reviews.push({
          id: student.id + "/" + week, studentId: student.id, week, courseName: course.name,
          dueAt: day(start, week * 7 - 1, 20).toISOString(), completed: week < 10,
          comment: "We reviewed " + course.name + ". Bring the feedback on " + task.name + " to our next meeting.",
          action: "Set aside 30 minutes to review the next " + course.name + " assignment."
        });
      }
    });
    return {
      metadata: [{ id: "seed", revision: revision(today), date: formatDateInputValue_(today), term, days }],
      students, courses, enrollments, assignments, submissions, reviews
    };
  }

  const tables = ["metadata", "students", "courses", "enrollments", "assignments", "submissions", "reviews"];
  const editable = ["watchlist", "notes"];

  function open() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open("coachlens-fictional-v1", 1);
      request.onupgradeneeded = () => {
        for (const table of [...tables, ...editable]) request.result.createObjectStore(table, { keyPath: "id" });
      };
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  function transaction(db, stores, mode, work) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(stores, mode);
      tx.onabort = () => reject(tx.error || new Error("The demo database is unavailable."));
      tx.oncomplete = resolve;
      work(tx);
    });
  }

  async function initialize(today) {
    let db;
    let data = {};
    try {
      db = await open();
      // Refresh the date-relative fixtures atomically. Keep locally saved notes and watchlists.
      await transaction(db, tables, "readwrite", tx => {
        const lookup = tx.objectStore("metadata").get("seed");
        lookup.onsuccess = () => {
          if (lookup.result?.revision === revision(today)) return;
          const fresh = seed(today);
          for (const table of tables) {
            const store = tx.objectStore(table);
            store.clear();
            for (const row of fresh[table]) store.put(row);
          }
        };
      });
      await transaction(db, tables, "readonly", tx => {
        for (const name of tables) {
          const read = tx.objectStore(name).getAll();
          read.onsuccess = () => { data[name] = read.result; };
        }
      });
    } catch (error) {
      db?.close();
      db = null;
      data = seed(today);
    }
    const memory = { watchlist: new Map(), notes: new Map() };
    async function rows(table) {
      if (!db) return [...memory[table].values()];
      let result;
      await transaction(db, [table], "readonly", tx => {
        const query = tx.objectStore(table).getAll();
        query.onsuccess = () => { result = query.result; };
      });
      return result;
    }
    async function update(table, row, remove = false) {
      if (!db) {
        if (remove) memory[table].delete(row.id);
        else memory[table].set(row.id, row);
        return;
      }
      await transaction(db, [table], "readwrite", tx => {
        const store = tx.objectStore(table);
        if (remove) store.delete(row.id);
        else store.put(row);
      });
    }
    async function reset() {
      if (db) await transaction(db, editable, "readwrite", tx => {
        for (const table of editable) tx.objectStore(table).clear();
      });
      for (const table of editable) memory[table].clear();
    }
    return { data, rows, update, reset, persistent: Boolean(db) };
  }
  return { initialize, seed, day };
})();
