import { mockUserAccounts, mockStudents, mockProfessors, mockSecretaryInfo } from '../data/mockData';
import type { UserAccount, Student, Professor, SecretaryInfo } from '../types';

// Activity Log Type
export interface ActivityLog {
  id: string;
  timestamp: string;
  actor: string; // Who performed the action
  actorRole: string;
  action: string; // e.g., "Created Student Account", "Deleted Faculty Account"
  targetEmail: string;
  targetRole: string;
  details?: string;
}

// LocalStorage Keys
const STORAGE_KEYS = {
  USER_ACCOUNTS: 'cpe_user_accounts',
  STUDENTS: 'cpe_students',
  PROFESSORS: 'cpe_professors',
  SECRETARIES: 'cpe_secretaries',
  ACTIVITY_LOGS: 'cpe_activity_logs',
};

// Initialize localStorage with mock data if not exists
export function initializeStorage() {
  if (!localStorage.getItem(STORAGE_KEYS.USER_ACCOUNTS)) {
    localStorage.setItem(STORAGE_KEYS.USER_ACCOUNTS, JSON.stringify(mockUserAccounts));
  }
  if (!localStorage.getItem(STORAGE_KEYS.STUDENTS)) {
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(mockStudents));
  }
  if (!localStorage.getItem(STORAGE_KEYS.PROFESSORS)) {
    localStorage.setItem(STORAGE_KEYS.PROFESSORS, JSON.stringify(mockProfessors));
  }
  if (!localStorage.getItem(STORAGE_KEYS.SECRETARIES)) {
    localStorage.setItem(STORAGE_KEYS.SECRETARIES, JSON.stringify(mockSecretaryInfo));
  }
  if (!localStorage.getItem(STORAGE_KEYS.ACTIVITY_LOGS)) {
    localStorage.setItem(STORAGE_KEYS.ACTIVITY_LOGS, JSON.stringify([]));
  }
}

// Get all user accounts
export function getAllUserAccounts(): UserAccount[] {
  const data = localStorage.getItem(STORAGE_KEYS.USER_ACCOUNTS);
  return data ? JSON.parse(data) : mockUserAccounts;
}

// Get all students
export function getAllStudents(): Student[] {
  const data = localStorage.getItem(STORAGE_KEYS.STUDENTS);
  return data ? JSON.parse(data) : mockStudents;
}

// Get all professors
export function getAllProfessors(): Professor[] {
  const data = localStorage.getItem(STORAGE_KEYS.PROFESSORS);
  return data ? JSON.parse(data) : mockProfessors;
}

// Get all secretaries
export function getAllSecretaries(): SecretaryInfo[] {
  const data = localStorage.getItem(STORAGE_KEYS.SECRETARIES);
  return data ? JSON.parse(data) : mockSecretaryInfo;
}

// Get activity logs
export function getActivityLogs(): ActivityLog[] {
  const data = localStorage.getItem(STORAGE_KEYS.ACTIVITY_LOGS);
  return data ? JSON.parse(data) : [];
}

// Add activity log
export function addActivityLog(log: Omit<ActivityLog, 'id' | 'timestamp'>) {
  const logs = getActivityLogs();
  const newLog: ActivityLog = {
    id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date().toISOString(),
    ...log,
  };
  logs.unshift(newLog); // Add to beginning
  // Keep only last 100 logs
  if (logs.length > 100) {
    logs.splice(100);
  }
  localStorage.setItem(STORAGE_KEYS.ACTIVITY_LOGS, JSON.stringify(logs));
  return newLog;
}

// Create Student Account
export function createStudentAccount(data: {
  fullName: string;
  email: string;
  password: string;
  studentNumber: string;
  program: string;
  yearLevel: number;
}) {
  const userAccounts = getAllUserAccounts();
  const students = getAllStudents();

  // Check if email already exists
  if (userAccounts.some(u => u.Email.toLowerCase() === data.email.toLowerCase())) {
    throw new Error('Email already exists');
  }

  // Check if student number already exists
  if (students.some(s => s.StudentNumber === data.studentNumber)) {
    throw new Error('Student number already exists');
  }

  // Get next UserID and StudentID
  const nextUserID = Math.max(...userAccounts.map(u => u.UserID), 0) + 1;
  const nextStudentID = Math.max(...students.map(s => s.StudentID), 0) + 1;

  // Create USER_ACCOUNT
  const newUserAccount: UserAccount = {
    UserID: nextUserID,
    RoleID: 1, // Student role
    Email: data.email,
    PasswordHash: data.password, // In production, this should be hashed
    IsActive: true,
    CreatedAt: new Date().toISOString(),
    LastLoginAt: null,
  };

  // Create STUDENT record
  const newStudent: Student = {
    StudentID: nextStudentID,
    UserID: nextUserID,
    StudentNumber: data.studentNumber,
    StudentName: data.fullName,
    Program: data.program,
    YearLevel: data.yearLevel,
    EnrollmentStatus: 'Enrolled',
  };

  // Save to localStorage
  userAccounts.push(newUserAccount);
  students.push(newStudent);
  localStorage.setItem(STORAGE_KEYS.USER_ACCOUNTS, JSON.stringify(userAccounts));
  localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));

  // Log activity
  addActivityLog({
    actor: 'Self Registration',
    actorRole: 'Student',
    action: 'Created Student Account',
    targetEmail: data.email,
    targetRole: 'Student',
    details: `${data.fullName} - ${data.studentNumber}`,
  });

  return { userAccount: newUserAccount, student: newStudent };
}

// Create Professor Account (by Admin)
export function createProfessorAccount(data: {
  fullName: string;
  email: string;
  password: string;
  employeeNumber: string;
  department: string;
  position: string;
  createdBy: string;
  createdByRole: string;
}) {
  const userAccounts = getAllUserAccounts();
  const professors = getAllProfessors();

  // Check if email already exists
  if (userAccounts.some(u => u.Email.toLowerCase() === data.email.toLowerCase())) {
    throw new Error('Email already exists');
  }

  // Get next IDs
  const nextUserID = Math.max(...userAccounts.map(u => u.UserID), 0) + 1;
  const nextProfessorID = Math.max(...professors.map(p => p.ProfessorID), 0) + 1;

  // Create USER_ACCOUNT
  const newUserAccount: UserAccount = {
    UserID: nextUserID,
    RoleID: 2, // Professor role
    Email: data.email,
    PasswordHash: data.password,
    IsActive: true,
    CreatedAt: new Date().toISOString(),
    LastLoginAt: null,
  };

  // Find department ID (simplified - using department name)
  const departmentMap: Record<string, number> = {
    'Computer Engineering': 1,
    'Electrical Engineering': 2,
    'Electronics Engineering': 3,
    'Mechanical Engineering': 4,
  };

  const newProfessor: Professor = {
    ProfessorID: nextProfessorID,
    UserID: nextUserID,
    DepartmentID: departmentMap[data.department] || 1,
    ProfessorName: data.fullName,
    EmployeeNumber: data.employeeNumber,
    Position: data.position,
    DefaultAvailabilityStatus: 'Available',
  };

  // Save to localStorage
  userAccounts.push(newUserAccount);
  professors.push(newProfessor);
  localStorage.setItem(STORAGE_KEYS.USER_ACCOUNTS, JSON.stringify(userAccounts));
  localStorage.setItem(STORAGE_KEYS.PROFESSORS, JSON.stringify(professors));

  // Log activity
  addActivityLog({
    actor: data.createdBy,
    actorRole: data.createdByRole,
    action: 'Created Faculty Account',
    targetEmail: data.email,
    targetRole: 'Professor',
    details: `${data.fullName} - ${data.department}`,
  });

  return { userAccount: newUserAccount, professor: newProfessor };
}

// Create Admin Account (by SuperAdmin)
export function createAdminAccount(data: {
  fullName: string;
  email: string;
  password: string;
  roleType: string;
  adminLevel: 'Level 1' | 'Level 2' | 'Level 3';
  createdBy: string;
}) {
  const userAccounts = getAllUserAccounts();
  const secretaries = getAllSecretaries();

  // Check if email already exists
  if (userAccounts.some(u => u.Email.toLowerCase() === data.email.toLowerCase())) {
    throw new Error('Email already exists');
  }

  // Get next UserID
  const nextUserID = Math.max(...userAccounts.map(u => u.UserID), 0) + 1;

  // Create USER_ACCOUNT
  const newUserAccount: UserAccount = {
    UserID: nextUserID,
    RoleID: 3, // Secretary/Admin role
    Email: data.email,
    PasswordHash: data.password,
    IsActive: true,
    CreatedAt: new Date().toISOString(),
    LastLoginAt: null,
  };

  // Create SecretaryInfo
  const newSecretary: SecretaryInfo = {
    UserID: nextUserID,
    AdminLevel: data.adminLevel,
    RoleType: data.roleType,
  };

  // Save to localStorage
  userAccounts.push(newUserAccount);
  secretaries.push(newSecretary);
  localStorage.setItem(STORAGE_KEYS.USER_ACCOUNTS, JSON.stringify(userAccounts));
  localStorage.setItem(STORAGE_KEYS.SECRETARIES, JSON.stringify(secretaries));

  // Log activity
  addActivityLog({
    actor: data.createdBy,
    actorRole: 'SuperAdmin',
    action: 'Created Admin Account',
    targetEmail: data.email,
    targetRole: 'Secretary',
    details: `${data.fullName} - ${data.roleType} (${data.adminLevel})`,
  });

  return { userAccount: newUserAccount, secretary: newSecretary };
}

// Delete User Account
export function deleteUserAccount(userID: number, deletedBy: string, deletedByRole: string) {
  const userAccounts = getAllUserAccounts();
  const students = getAllStudents();
  const professors = getAllProfessors();
  const secretaries = getAllSecretaries();

  const user = userAccounts.find(u => u.UserID === userID);
  if (!user) {
    throw new Error('User not found');
  }

  // Determine user type
  const student = students.find(s => s.UserID === userID);
  const professor = professors.find(p => p.UserID === userID);
  const secretary = secretaries.find(s => s.UserID === userID);

  let roleType = 'Unknown';
  let details = '';

  if (student) {
    roleType = 'Student';
    details = `${student.StudentName} - ${student.StudentNumber}`;
  } else if (professor) {
    roleType = 'Professor';
    details = professor.ProfessorName;
  } else if (secretary) {
    roleType = 'Secretary';
    details = secretary.RoleType;
  }

  // Remove from all arrays
  const updatedUserAccounts = userAccounts.filter(u => u.UserID !== userID);
  const updatedStudents = students.filter(s => s.UserID !== userID);
  const updatedProfessors = professors.filter(p => p.UserID !== userID);
  const updatedSecretaries = secretaries.filter(s => s.UserID !== userID);

  // Save to localStorage
  localStorage.setItem(STORAGE_KEYS.USER_ACCOUNTS, JSON.stringify(updatedUserAccounts));
  localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(updatedStudents));
  localStorage.setItem(STORAGE_KEYS.PROFESSORS, JSON.stringify(updatedProfessors));
  localStorage.setItem(STORAGE_KEYS.SECRETARIES, JSON.stringify(updatedSecretaries));

  // Log activity
  addActivityLog({
    actor: deletedBy,
    actorRole: deletedByRole,
    action: `Deleted ${roleType} Account`,
    targetEmail: user.Email,
    targetRole: roleType,
    details: details,
  });

  return true;
}

// Toggle User Account Status
export function toggleUserStatus(userID: number, toggledBy: string, toggledByRole: string) {
  const userAccounts = getAllUserAccounts();
  const user = userAccounts.find(u => u.UserID === userID);
  
  if (!user) {
    throw new Error('User not found');
  }

  user.IsActive = !user.IsActive;
  localStorage.setItem(STORAGE_KEYS.USER_ACCOUNTS, JSON.stringify(userAccounts));

  // Log activity
  addActivityLog({
    actor: toggledBy,
    actorRole: toggledByRole,
    action: user.IsActive ? 'Activated Account' : 'Deactivated Account',
    targetEmail: user.Email,
    targetRole: user.RoleID === 1 ? 'Student' : user.RoleID === 2 ? 'Professor' : 'Secretary',
    details: `Account ${user.IsActive ? 'activated' : 'deactivated'}`,
  });

  return user;
}
