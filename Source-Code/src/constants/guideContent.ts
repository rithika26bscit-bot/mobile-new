import { FaqEntry, GlossaryEntry, GuideStep, PrepItem } from '../types';

export const GUIDE_STEPS: GuideStep[] = [
  {
    id: 'step-1',
    stepNumber: 1,
    title: 'Pick the Source App Clearly',
    shortSummary: 'Know which app or portal sends the alert.',
    plainExplanation:
      'Many people lose track of alerts because they forget where a notification actually came from. Start by naming the exact app, college portal, or service.',
    whatYouNeed: [
      'Exact app or website name (e.g., Google Classroom, WhatsApp, Bank App)',
      'A short friendly title so you recognize it fast',
    ],
    tip: 'Keep titles under 4 words like "Exam Portal Alerts" or "Lab Group Updates".',
    accent: 'blue',
  },
  {
    id: 'step-2',
    stepNumber: 2,
    title: 'Choose the Right Category & Priority',
    shortSummary: 'Separate urgent school alerts from casual pings.',
    plainExplanation:
      'Not every notification deserves your attention right away. High priority is only for alerts that affect deadlines, exams, safety, or money.',
    whatYouNeed: [
      'Category (Education, Government Services, College, Personal, Finance, Health, Others)',
      'Priority level: High (urgent), Normal (same day), or Low (later)',
    ],
    tip: 'Limit High Priority to 3–5 sources so important alerts always stand out.',
    accent: 'purple',
  },
  {
    id: 'step-3',
    stepNumber: 3,
    title: 'Decide How It Should Arrive',
    shortSummary: 'Instant ping, daily digest, scheduled, or silent.',
    plainExplanation:
      'Delivery mode controls interruption. Instant sends immediately; Digest groups updates together; Scheduled waits until a chosen window; Silent keeps it quietly in the tray.',
    whatYouNeed: [
      'Preferred delivery mode (Instant, Digest, Scheduled, or Silent)',
      'Quiet hours start & end time (for example 22:00 – 07:00)',
    ],
    tip: 'Put class chats on Digest during lectures and Exams on Instant.',
    accent: 'indigo',
  },
  {
    id: 'step-4',
    stepNumber: 4,
    title: 'Fill the Checklist & Keep It Updated',
    shortSummary: 'Track missing info and check status anytime.',
    plainExplanation:
      'Whenever an entry is missing details, Alertia marks it "Needs Info" so nothing slips through the cracks. Update your checklist and notes as rules change each semester.',
    whatYouNeed: [
      'What action is required when this alert appears',
      'Check off every setup detail so your record turns Active',
    ],
    tip: 'Review your Summary tab once a week to clear "Needs Info" items in under 2 minutes.',
    accent: 'teal',
  },
];

export const PREP_CHECKLIST: PrepItem[] = [
  {
    id: 'prep-1',
    label: 'List the apps that matter most to you',
    whyNeeded: 'Helps you focus on school, exams, and key reminders instead of noise.',
  },
  {
    id: 'prep-2',
    label: 'Decide which alerts are truly urgent (High Priority)',
    whyNeeded: 'Prevents important deadlines from getting buried under casual messages.',
  },
  {
    id: 'prep-3',
    label: 'Pick your study or sleep quiet hours',
    whyNeeded: 'Protects focus time while keeping critical alerts organized.',
  },
  {
    id: 'prep-4',
    label: 'Know the action each notification needs',
    whyNeeded: 'Turns confusing alerts into clear, quick next steps.',
  },
  {
    id: 'prep-5',
    label: 'Plan a weekly 2-minute Summary review',
    whyNeeded: 'Keeps your notification organizer accurate as classes or apps change.',
  },
];

export const GLOSSARY_ITEMS: GlossaryEntry[] = [
  {
    id: 'gl-1',
    term: 'Instant Delivery',
    meaning: 'Shows the alert immediately with sound or vibration.',
    example: 'Exam timetable changes or urgent fee deadlines.',
  },
  {
    id: 'gl-2',
    term: 'Digest Mode',
    meaning: 'Bundles non-urgent alerts together to view at once.',
    example: 'Club announcements or student forum replies.',
  },
  {
    id: 'gl-3',
    term: 'Quiet Hours',
    meaning: 'A planned window where distractions are muted so you can rest or study.',
    example: '22:00 – 07:00 overnight or during exam prep.',
  },
  {
    id: 'gl-4',
    term: 'Needs Info Status',
    meaning: 'A reminder that this record still has missing checklist items or details.',
    example: 'A new app added without selecting delivery mode or action steps.',
  },
  {
    id: 'gl-5',
    term: 'Scheduled Window',
    meaning: 'Allows notifications only during specific times of the day.',
    example: 'Assignment reminders delivered at 18:00 every evening.',
  },
];

export const FAQ_ITEMS: FaqEntry[] = [
  {
    id: 'faq-1',
    question: 'Why does a record say "Needs Info"?',
    answer:
      'It means one or more setup steps (like quiet hours, delivery mode, or action required) are still unchecked. Open the record and complete the checklist to mark it ready.',
  },
  {
    id: 'faq-2',
    question: 'Does Alertia require an internet account or login?',
    answer:
      'No! Alertia works 100% offline. All your records, guide progress, and update history stay privately on your Android device.',
  },
  {
    id: 'faq-3',
    question: 'How do I share my current organizer status?',
    answer:
      'Open the Summary tab (or Settings) and tap "Share Status Summary". Alertia generates a clean, readable report you can send to classmates, mentors, or save to your notes.',
  },
  {
    id: 'faq-4',
    question: 'Can I make text larger and easier to read?',
    answer:
      'Yes! Go to Settings and switch on "Large Readable Text" to gently scale up text across the app.',
  },
];
