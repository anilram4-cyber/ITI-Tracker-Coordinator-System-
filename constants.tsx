
import React from 'react';

export const APP_CONFIG = {
  adminEmail: 'anilram4@gmail.com',
  defaultPassword: 'admin123',
  appName: 'ITI Tracker Cloud System',
  version: '3.1.0',
  developer: 'R. Anil',
  // YE AAPKI SHEET KI ID HAI (LOCKED)
  spreadsheetId: '1FiJSg7vx6svudDGC4edSziqCxzXv1KL13_C__u-b-2c',
  // Direct Data Links
  traineeCloudUrl: 'https://docs.google.com/spreadsheets/d/1FiJSg7vx6svudDGC4edSziqCxzXv1KL13_C__u-b-2c/gviz/tq?tqx=out:csv&sheet=Trainee_Master',
  instructorCloudUrl: 'https://docs.google.com/spreadsheets/d/1FiJSg7vx6svudDGC4edSziqCxzXv1KL13_C__u-b-2c/gviz/tq?tqx=out:csv&sheet=Instructor_Master',
  masterSheetUrl: 'https://docs.google.com/spreadsheets/d/1FiJSg7vx6svudDGC4edSziqCxzXv1KL13_C__u-b-2c/edit#gid=0'
};

export const TRAINEE_HEADERS = [
  'Sr.No', 'ITI Name', 'ITI Code', 'District', 'Roll No', 'Trainee Name',
  'Trade Name', 'Trade Code', 'Course Duration', 'sessionYear', 'Mobile No',
  'email', 'Result', 'Apprenticeship', 'Employment', 'Self Employment',
  'Higher Education', 'Eligible'
];

export const INSTRUCTOR_HEADERS = [
  'Sr.No', 'ITI Name', 'ITI Code', 'Trade Name', 'Trade Code',
  'Employee Name', 'Employee ID', 'Contact', 'Email',
  'Joining Date', 'Exit Date'
];

export const MOCK_TRAINEES = [];
export const MOCK_INSTRUCTORS = [];
