export const contact = {
  email: 'del20047@byui.edu',
  github: 'https://github.com/EnmaSantos',
  linkedin: 'https://www.linkedin.com/in/enmsan/',
  resume: '/resume.html',
}

export type Project = {
  slug: string
  name: string
  category: string
  intro: string
  stack: string[]
  repository: string
  demo: string
  action: string
  image?: string
  alt: string
  caption: string
  headline: string
  sections: [string, string][]
}

export const projects: Project[] = [
  {
    slug: 'coachlens',
    name: 'CoachLens',
    category: 'Education',
    intro: 'A coach can check grades across courses, review past conversations and spot missing work a student can still submit.',
    stack: ['JavaScript', 'Apps Script', 'Canvas API'],
    repository: 'CoachLens',
    demo: '/coachlens-demo/',
    action: 'Try demo',
    image: '/project-media/coachlens.jpg',
    alt: 'CoachLens dashboard for Maya Rivera with tabs for reviews, grades and follow-up',
    caption: 'Public demo with fictional student records',
    headline: 'Which assignments can a student still turn in?',
    sections: [
      ['Preparing for a meeting', 'At BYU–Idaho, coaches opened Canvas course by course and looked for past feedback in comments, spreadsheets and handwritten notes. I designed and deployed a dashboard that puts grades, assignment history and follow-up notes in one student record. The production system supports over 70 coaches working with more than 1,500 students.'],
      ['Finding work that matters today', 'A zero can mean a student missed an assignment, or that an external tool hasn’t posted the grade yet. The audit checks submission status, individual due dates and whether the assignment still accepts work. Coaches can use that list to decide what to tackle in the meeting.'],
      ['Keeping grade history current', 'I built resumable jobs for rosters, grades and risk checks. Batching and saved checkpoints let long syncs pick up where they stopped. Locks prevent overlapping runs, and the server checks access before returning student records. Daily snapshots let coaches compare a single week with a longer trend.'],
      ['Try a coaching session', 'Open the demo and select Maya Rivera. In the Week 9 assignment audit, look for the Cell Biology field report. Check whether Maya can still submit it, then open Grade History to compare her weekly and monthly results. The demo runs locally in your browser with 20 fictional students and 60 courses. It never connects to school systems.'],
    ],
  },
  {
    slug: 'vitalityvista',
    name: 'VitalityVista',
    category: 'Health & fitness',
    intro: 'A daily dashboard for workouts, meals and hydration. An import review catches duplicate weigh-ins before they change a progress chart.',
    stack: ['React', 'TypeScript', 'Deno', 'PostgreSQL'],
    repository: 'vitality_vista',
    demo: 'https://vitalityvista.enmasantos.dev/',
    action: 'Live app',
    image: '/project-media/vitality-dashboard.png',
    alt: 'Daily calories, water, goals and workout planner on the VitalityVista dashboard',
    caption: 'Dashboard with sample health data',
    headline: 'What happens when the scale syncs twice?',
    sections: [
      ['A daily routine', 'I started VitalityVista as a course project and kept building it for my own use. I connected a responsive React dashboard to authenticated Deno and Oak endpoints backed by PostgreSQL. I can log water, plan workouts and look up a meal by name or barcode.'],
      ['A preview before saving', 'The same weigh-in can appear twice after a device sync. I added a review step for Apple Health and RENPHO imports. Two equal readings seconds apart look like a duplicate. Different weights recorded one minute apart deserve a decision. The review keeps both values visible and lets me choose which one appears on the chart.'],
      ['Keeping dates consistent', 'A meal entered late in the evening can fall on the next day in UTC. I aligned local dates across the food log, daily calorie requests and SQL comparisons. I also added Vitest checks for health imports and for camera startup, timeout and cleanup during barcode scanning.'],
    ],
  },
  {
    slug: 'vibematch',
    name: 'VibeMatch',
    category: 'Web & mobile',
    intro: 'Two people swipe privately and see which movies they both liked, along with where to watch them in the US.',
    stack: ['Next.js', 'Supabase', 'SwiftUI', 'Kotlin'],
    repository: 'vibematch',
    demo: 'https://vibematch.enmasantos.dev/',
    action: 'Live app',
    image: '/project-media/vibematch.jpg',
    alt: 'VibeMatch landing page showing a movie card with streaming options and Like and Skip controls',
    caption: 'Live VibeMatch web interface',
    headline: 'Two people, one movie choice.',
    sections: [
      ['Setting up a movie night', 'I designed a short preference check in Figma, then built a responsive card deck in React. A room link or QR code lets a second person join. Each can choose a mood, genre or runtime, or skip straight to the movies.'],
      ['Keeping swipes responsive', 'The client starts saving a vote while the card animates away. A pending vote stays separate from a skip. The deck supports pointer gestures and explicit buttons, and keyboard users can open details with Enter or Space.'],
      ['Revealing a match', 'Supabase stores the session and each person’s choices. A first like saves a candidate. A second like reveals the match. Server-side TMDB and OMDb integrations supply movie details, ratings and US watch options.'],
      ['Trying it solo', 'The iOS and Android clients include an offline demo that simulates the second person. Choose “Explore the demo” in the native app to try a session without signing in.'],
    ],
  },
  {
    slug: 'f1',
    name: 'F1 Season Review',
    category: 'Data science',
    intro: 'How did Red Bull erase an 83-point deficit to finish third by one point? I traced the swings across 23 race weekends and tested a top-ten prediction model.',
    stack: ['Python', 'DuckDB', 'Plotly', 'scikit-learn'],
    repository: 'f1-race-predictions',
    demo: '/f1-2026/',
    action: 'Explore report',
    alt: 'Red Bull trailed McLaren by 83 points after Italy and finished one point ahead in Abu Dhabi',
    caption: 'Cumulative points gap across 23 race weekends',
    headline: 'From 83 points behind to one point ahead.',
    sections: [
      ['The fight for third', 'McLaren earned 34 more Sprint points than Red Bull. Red Bull earned 35 more Grand Prix points. The teams arrived in Abu Dhabi tied at 456, where Red Bull scored 29 to McLaren’s 28.'],
      ['Building the dataset', 'I checked 506 driver-weekend records against Formula1.com and FastF1. In DuckDB I separated finishing position from retirement status, since a driver can have both a numeric classification and a retirement. I estimated qualifying trends with Theil–Sen slopes and repeated each ranking with one race removed at a time.'],
      ['Testing a prediction', 'For each of the final 15 races I trained on earlier rounds only. Adding recent driver and team form to grid position improved top-ten probabilities in 12 races. The mean Brier score fell from 0.1570 to 0.1374. A lower score means the predicted probabilities were closer to the results.'],
    ],
  },
]

export const otherProjects = [
  { name: 'Kairo', repo: 'kairo', description: 'A voice journal prototype with Whisper transcription and FAISS search for related entries.' },
  { name: 'Cooking Companion', repo: 'cooking-companion', description: 'A native SwiftUI app for offline pantry tracking, resumable recipes and shopping lists.' },
  { name: 'Data Referee', repo: 'data-referee', description: 'A Python and SQL pipeline that flags duplicates and inconsistent records in live music event data.' },
]

export const dateFix = contact.github + '/vitality_vista/commit/cd2d78a8ff43dc2c3d8588f0147269a0a4d6680a'
