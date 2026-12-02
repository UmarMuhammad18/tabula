import type { Table } from '../types';

export const seedTables = (): Table[] => [
  {
    id: 'tbl_hackathon',
    name: 'Hackathon sign-ups',
    fields: [
      { id: 'fld_name', name: 'Name', type: 'text' },
      { id: 'fld_course', name: 'Course', type: 'text' },
      { id: 'fld_track', name: 'Track', type: 'select', options: ['Cyber', 'Games', 'AI', 'Open'] },
      { id: 'fld_team', name: 'Team size', type: 'number' },
      { id: 'fld_date', name: 'Signed up', type: 'date' },
      { id: 'fld_paid', name: 'Confirmed', type: 'checkbox' },
    ],
    rows: [
      { id: 'row_1', values: { fld_name: 'Aisha Khan', fld_course: 'Cyber Security', fld_track: 'Cyber', fld_team: 3, fld_date: '2026-11-20', fld_paid: true } },
      { id: 'row_2', values: { fld_name: 'Tom Reed', fld_course: 'Computer Science', fld_track: 'Games', fld_team: 2, fld_date: '2026-11-22', fld_paid: false } },
      { id: 'row_3', values: { fld_name: 'Priya Patel', fld_course: 'Data Science', fld_track: 'AI', fld_team: 4, fld_date: '2026-11-25', fld_paid: true } },
      { id: 'row_4', values: { fld_name: 'Daniel Okafor', fld_course: 'Software Engineering', fld_track: 'Open', fld_team: 1, fld_date: '2026-11-28', fld_paid: false } },
    ],
  },
  {
    id: 'tbl_reading',
    name: 'Reading list',
    fields: [
      { id: 'fld_title', name: 'Title', type: 'text' },
      { id: 'fld_status', name: 'Status', type: 'select', options: ['To read', 'Reading', 'Done'] },
      { id: 'fld_rating', name: 'Rating', type: 'number' },
    ],
    rows: [
      { id: 'row_r1', values: { fld_title: 'Clean Code', fld_status: 'Done', fld_rating: 4 } },
      { id: 'row_r2', values: { fld_title: 'Designing Data-Intensive Applications', fld_status: 'Reading', fld_rating: null } },
    ],
  },
];
