import type { User, Calendar, CalendarEvent, AISuggestion, ExtractedEvent } from './types'

// Week of Sun Apr 12 2026. "Today" pinned to Thu Apr 16 2026 (dayIndex 4).
const HOUR_H = 48
const toTop = (h: number, m: number) => (h - 7) * HOUR_H + (m / 60) * HOUR_H
const toH   = (durMin: number)        => (durMin / 60) * HOUR_H

export const MOCK_USER: User = {
  id:             'u1',
  email:          'alex@example.com',
  name:           'Alex Liu',
  avatarInitials: 'AL',
}

export const MOCK_CALENDARS: Calendar[] = [
  { id: 'work',     name: 'Work',     color: '#E04545' },
  { id: 'personal', name: 'Personal', color: '#3B82F6' },
  { id: 'health',   name: 'Health',   color: '#10B981' },
]

export const MOCK_EVENTS: CalendarEvent[] = [
  {
    id: 1, dayIndex: 1,
    title: 'Standup',
    top: toTop(9, 0), height: toH(30),
    color: '#E04545',
    timeLabel: '9:00 – 9:30am', dateLabel: 'Mon, Apr 13',
    videoLink: 'meet.google.com/abc',
    attendees: [
      { name: 'Alex Liu',  initials: 'AL', status: 'Organiser', organiser: true },
      { name: 'Sam Reyes', initials: 'SR', status: 'Accepted' },
    ],
    notes: 'Weekly engineering sync.',
  },
  {
    id: 2, dayIndex: 1,
    title: '1:1 with Dana',
    top: toTop(11, 0), height: toH(30),
    color: '#E04545',
    timeLabel: '11:00 – 11:30am', dateLabel: 'Mon, Apr 13',
  },
  {
    id: 3, dayIndex: 2,
    title: 'Design review',
    top: toTop(13, 0), height: toH(60),
    color: '#E04545',
    timeLabel: '1:00 – 2:00pm', dateLabel: 'Tue, Apr 14',
    videoLink: 'zoom.us/j/99',
    attendees: [
      { name: 'Alex Liu',   initials: 'AL', status: 'Organiser', organiser: true },
      { name: 'Jordan Pak', initials: 'JP', status: 'Accepted' },
      { name: 'Ada Chen',   initials: 'AC', status: 'Accepted' },
      { name: 'Mila Ortiz', initials: 'MO', status: 'Tentative' },
    ],
    notes: 'Review latest week-view mocks. Bring the token spreadsheet.',
  },
  {
    id: 4, dayIndex: 3,
    title: 'Coffee w/ Jordan',
    top: toTop(15, 30), height: toH(30),
    color: '#3B82F6',
    timeLabel: '3:30 – 4:00pm', dateLabel: 'Wed, Apr 15',
    location: 'Blue Bottle, 4th St',
  },
  {
    id: 5, dayIndex: 4,
    title: 'Lunch with Ada',
    top: toTop(13, 0), height: toH(60),
    color: '#E04545',
    timeLabel: '1:00 – 2:00pm', dateLabel: 'Thu, Apr 16',
    location: 'Tartine',
  },
  {
    id: 6, dayIndex: 4,
    title: 'Product review',
    top: toTop(15, 0), height: toH(60),
    color: '#E04545',
    timeLabel: '3:00 – 4:00pm', dateLabel: 'Thu, Apr 16',
    videoLink: 'meet.google.com/xyz',
  },
  {
    id: 7, dayIndex: 4,
    title: 'Gym',
    top: toTop(18, 30), height: toH(45),
    color: '#10B981',
    timeLabel: '6:30 – 7:15pm', dateLabel: 'Thu, Apr 16',
  },
  {
    id: 8, dayIndex: 5,
    title: 'All-hands',
    top: toTop(10, 0), height: toH(60),
    color: '#E04545',
    timeLabel: '10:00 – 11:00am', dateLabel: 'Fri, Apr 17',
  },
  {
    id: 9, dayIndex: 5,
    title: 'Dinner with M.',
    top: toTop(19, 0), height: toH(90),
    color: '#3B82F6',
    timeLabel: '7:00 – 8:30pm', dateLabel: 'Fri, Apr 17',
    location: 'Nopa',
  },
]

export const MOCK_EXTRACTED_EVENTS: ExtractedEvent[] = [
  { id: 'e1', title: 'Project Kickoff',  date: '2026-10-15', time: '10:00 AM', sourceFile: 'Project_Plan_Q4.pdf', status: 'pending' },
  { id: 'e2', title: 'Budget Review',    date: '2026-10-22', time: '02:30 PM', sourceFile: 'Project_Plan_Q4.pdf', status: 'pending' },
  { id: 'e3', title: 'Design Sprint',    date: '2026-11-01', time: '09:00 AM', sourceFile: 'Project_Plan_Q4.pdf', status: 'pending' },
  { id: 'e4', title: 'Client Meeting',   date: '2026-11-15', time: '11:15 AM', sourceFile: 'Project_Plan_Q4.pdf', status: 'pending' },
  { id: 'e5', title: 'Final Delivery',   date: '2026-12-20', time: '05:00 PM', sourceFile: 'Project_Plan_Q4.pdf', status: 'pending' },
]

export const MOCK_SUGGESTIONS: AISuggestion[] = [
  {
    id: 's1',
    body: "You have a 30-minute gap at 2:30pm — good time for that call with Priya?",
    detail: "Moves nothing on your calendar.",
    primary: 'Schedule',
  },
  {
    id: 's2',
    body: "Friday is stacked. Want me to shift the 3pm product review to Monday?",
    detail: "All 4 attendees are free at 10am Monday.",
    primary: 'Move it',
  },
  {
    id: 's3',
    body: "You haven't blocked focus time this week.",
    detail: "2 hours free tomorrow 9–11am.",
    primary: 'Block it',
  },
]
