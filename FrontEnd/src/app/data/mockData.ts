import type {
  Role,
  UserAccount,
  Department,
  Course,
  Curriculum,
  CurriculumSubject,
  Student,
  Professor,
  ProfessorCourse,
  ConsultationCategory,
  ProfessorSchedule,
  ConsultationRequest,
  ConsultationMinutes,
  NotificationLog,
  AuditLog,
  SecretaryInfo,
  ConsultationRequestWithDetails,
  StudentWithDetails,
  ProfessorWithDetails,
} from "../types";

// ============================================
// 1. ROLES
// ============================================
export const mockRoles: Role[] = [
  { RoleID: 1, RoleName: "Student", AccessLevel: 1 },
  { RoleID: 2, RoleName: "Professor", AccessLevel: 2 },
  { RoleID: 3, RoleName: "Secretary", AccessLevel: 3 },
  { RoleID: 4, RoleName: "SuperAdmin", AccessLevel: 4 },
];

// ============================================
// 2. USER_ACCOUNTS
// ============================================
export const mockUserAccounts: UserAccount[] = [
  // SuperAdmin
  {
    UserID: 1,
    RoleID: 4,
    Email: "maria.santos@tip.edu.ph",
    PasswordHash: "hashed_password",
    IsActive: true,
    CreatedAt: "2025-01-01T00:00:00Z",
    LastLoginAt: "2026-03-02T08:00:00Z",
  },
  // Secretaries (Admins)
  {
    UserID: 2,
    RoleID: 3,
    Email: "jennifer.enriquez@tip.edu.ph",
    PasswordHash: "hashed_password",
    IsActive: true,
    CreatedAt: "2025-01-15T00:00:00Z",
    LastLoginAt: "2026-03-01T09:00:00Z",
  },
  {
    UserID: 3,
    RoleID: 3,
    Email: "ruth.lagumbay@tip.edu.ph",
    PasswordHash: "hashed_password",
    IsActive: true,
    CreatedAt: "2025-01-15T00:00:00Z",
    LastLoginAt: "2026-02-28T10:00:00Z",
  },
  {
    UserID: 4,
    RoleID: 3,
    Email: "mark.santos@tip.edu.ph",
    PasswordHash: "hashed_password",
    IsActive: true,
    CreatedAt: "2025-01-15T00:00:00Z",
    LastLoginAt: "2026-02-27T11:00:00Z",
  },
  // Professors
  {
    UserID: 5,
    RoleID: 2,
    Email: "jayson.ferrer@tip.edu.ph",
    PasswordHash: "hashed_password",
    IsActive: true,
    CreatedAt: "2025-02-01T00:00:00Z",
    LastLoginAt: "2026-03-02T07:30:00Z",
  },
  {
    UserID: 6,
    RoleID: 2,
    Email: "berlim.limbauan@tip.edu.ph",
    PasswordHash: "hashed_password",
    IsActive: true,
    CreatedAt: "2025-02-01T00:00:00Z",
    LastLoginAt: "2026-03-01T08:45:00Z",
  },
  {
    UserID: 7,
    RoleID: 2,
    Email: "miko.gorospe@tip.edu.ph",
    PasswordHash: "hashed_password",
    IsActive: true,
    CreatedAt: "2025-02-01T00:00:00Z",
    LastLoginAt: "2026-03-02T09:15:00Z",
  },
  {
    UserID: 13,
    RoleID: 2,
    Email: "adrian.ignacio@tip.edu.ph",
    PasswordHash: "hashed_password",
    IsActive: true,
    CreatedAt: "2025-02-01T00:00:00Z",
    LastLoginAt: "2026-03-02T09:15:00Z",
  },
  {
    UserID: 14,
    RoleID: 2,
    Email: "jennalyn.mindoro@tip.edu.ph",
    PasswordHash: "hashed_password",
    IsActive: true,
    CreatedAt: "2025-02-01T00:00:00Z",
    LastLoginAt: "2026-03-02T09:15:00Z",
  },
  {
    UserID: 15,
    RoleID: 2,
    Email: "fjordan.allego@tip.edu.ph",
    PasswordHash: "hashed_password",
    IsActive: true,
    CreatedAt: "2025-02-01T00:00:00Z",
    LastLoginAt: "2026-03-02T09:15:00Z",
  },
  // Students
  {
    UserID: 8,
    RoleID: 1,
    Email: "2410595@tip.edu.ph",
    PasswordHash: "hashed_password",
    IsActive: true,
    CreatedAt: "2024-06-15T00:00:00Z",
    LastLoginAt: "2026-03-02T06:00:00Z",
  },
  {
    UserID: 9,
    RoleID: 1,
    Email: "2411234@tip.edu.ph",
    PasswordHash: "hashed_password",
    IsActive: true,
    CreatedAt: "2024-06-15T00:00:00Z",
    LastLoginAt: "2026-03-01T14:30:00Z",
  },
  {
    UserID: 10,
    RoleID: 1,
    Email: "2511456@tip.edu.ph",
    PasswordHash: "hashed_password",
    IsActive: true,
    CreatedAt: "2025-06-15T00:00:00Z",
    LastLoginAt: "2026-03-02T10:00:00Z",
  },
  {
    UserID: 11,
    RoleID: 1,
    Email: "2512789@tip.edu.ph",
    PasswordHash: "hashed_password",
    IsActive: true,
    CreatedAt: "2025-06-15T00:00:00Z",
    LastLoginAt: "2026-02-28T16:20:00Z",
  },
  {
    UserID: 12,
    RoleID: 1,
    Email: "2313567@tip.edu.ph",
    PasswordHash: "hashed_password",
    IsActive: true,
    CreatedAt: "2023-06-15T00:00:00Z",
    LastLoginAt: "2026-03-01T11:45:00Z",
  },
];

// ============================================
// Secretary Information (Admin Levels)
// ============================================
export const mockSecretaryInfo: SecretaryInfo[] = [
  {
    UserID: 2,
    AdminLevel: "Level 1",
    RoleType: "Department Chair",
  },
  {
    UserID: 3,
    AdminLevel: "Level 2",
    RoleType: "Secretary",
  },
  {
    UserID: 4,
    AdminLevel: "Level 3",
    RoleType: "Program Coordinator",
  },
];

// ============================================
// 3. DEPARTMENTS
// ============================================
export const mockDepartments: Department[] = [
  { DepartmentID: 1, DepartmentName: "College of Engineering" },
  { DepartmentID: 2, DepartmentName: "College of Education" },
  { DepartmentID: 3, DepartmentName: "College of Business" },
];

// ============================================
// 4. COURSES
// ============================================
export const mockCourses: Course[] = [
  {
    CourseID: 1,
    DepartmentID: 1,
    CourseName: "BS Computer Engineering",
    CourseCode: "BSCpE",
  },
  {
    CourseID: 2,
    DepartmentID: 1,
    CourseName: "BS Information Technology",
    CourseCode: "BSIT",
  },
  {
    CourseID: 3,
    DepartmentID: 2,
    CourseName: "BS Education",
    CourseCode: "BSED",
  },
];

// ============================================
// 5. CURRICULUM
// ============================================
export const mockCurricula: Curriculum[] = [
  {
    CurriculumID: 1,
    CourseID: 1,
    CurriculumYear: 2023,
    Description: "BSCpE Curriculum 2023",
  },
  {
    CurriculumID: 2,
    CourseID: 1,
    CurriculumYear: 2024,
    Description:
      "BSCpE Curriculum 2024 - Updated with AI/ML courses",
  },
  {
    CurriculumID: 3,
    CourseID: 2,
    CurriculumYear: 2023,
    Description: "BSIT Curriculum 2023",
  },
];

// ============================================
// 6. CURRICULUM_SUBJECTS
// ============================================
export const mockCurriculumSubjects: CurriculumSubject[] = [
  // BSCpE 2024 - 1st Year
  {
    SubjectID: 1,
    CurriculumID: 2,
    SubjectCode: "CPE101",
    SubjectName: "Introduction to Computer Engineering",
    YearLevel: 1,
    Semester: 1,
  },
  {
    SubjectID: 2,
    CurriculumID: 2,
    SubjectCode: "MATH101",
    SubjectName: "Calculus 1",
    YearLevel: 1,
    Semester: 1,
  },
  {
    SubjectID: 3,
    CurriculumID: 2,
    SubjectCode: "PHYS101",
    SubjectName: "Physics for Engineers",
    YearLevel: 1,
    Semester: 1,
  },
  {
    SubjectID: 4,
    CurriculumID: 2,
    SubjectCode: "CPE102",
    SubjectName: "Computer Programming 1",
    YearLevel: 1,
    Semester: 2,
  },
  {
    SubjectID: 5,
    CurriculumID: 2,
    SubjectCode: "MATH102",
    SubjectName: "Calculus 2",
    YearLevel: 1,
    Semester: 2,
  },
  // BSCpE 2024 - 2nd Year
  {
    SubjectID: 6,
    CurriculumID: 2,
    SubjectCode: "CPE201",
    SubjectName: "Data Structures and Algorithms",
    YearLevel: 2,
    Semester: 1,
  },
  {
    SubjectID: 7,
    CurriculumID: 2,
    SubjectCode: "CPE202",
    SubjectName: "Digital Logic Design",
    YearLevel: 2,
    Semester: 1,
  },
  {
    SubjectID: 8,
    CurriculumID: 2,
    SubjectCode: "CPE203",
    SubjectName: "Object-Oriented Programming",
    YearLevel: 2,
    Semester: 2,
  },
  {
    SubjectID: 9,
    CurriculumID: 2,
    SubjectCode: "CPE204",
    SubjectName: "Microprocessor Systems",
    YearLevel: 2,
    Semester: 2,
  },
  // BSCpE 2024 - 3rd Year
  {
    SubjectID: 10,
    CurriculumID: 2,
    SubjectCode: "CPE301",
    SubjectName: "Database Management Systems",
    YearLevel: 3,
    Semester: 1,
  },
  {
    SubjectID: 11,
    CurriculumID: 2,
    SubjectCode: "CPE302",
    SubjectName: "Computer Networks",
    YearLevel: 3,
    Semester: 1,
  },
  {
    SubjectID: 12,
    CurriculumID: 2,
    SubjectCode: "CPE303",
    SubjectName: "Software Engineering",
    YearLevel: 3,
    Semester: 2,
  },
  {
    SubjectID: 13,
    CurriculumID: 2,
    SubjectCode: "CPE304",
    SubjectName: "Embedded Systems",
    YearLevel: 3,
    Semester: 2,
  },
  // BSCpE 2024 - 4th Year
  {
    SubjectID: 14,
    CurriculumID: 2,
    SubjectCode: "CPE401",
    SubjectName: "CpE Design Project 1",
    YearLevel: 4,
    Semester: 1,
  },
  {
    SubjectID: 15,
    CurriculumID: 2,
    SubjectCode: "CPE402",
    SubjectName: "CpE Design Project 2",
    YearLevel: 4,
    Semester: 2,
  },
];

// ============================================
// 7. STUDENTS
// ============================================
export const mockStudents: Student[] = [
  {
    StudentID: 1,
    UserID: 8,
    CurriculumID: 2,
    StudentName: "Lance Kelly Manlangit",
    YearLevel: 2,
    Semester: 2,
  },
  {
    StudentID: 2,
    UserID: 9,
    CurriculumID: 2,
    StudentName: "Jarren Gatdula",
    YearLevel: 2,
    Semester: 2,
  },
  {
    StudentID: 3,
    UserID: 10,
    CurriculumID: 2,
    StudentName: "Venn Laurence Ruga",
    YearLevel: 1,
    Semester: 2,
  },
  {
    StudentID: 4,
    UserID: 11,
    CurriculumID: 2,
    StudentName: "Ernest Ponce",
    YearLevel: 1,
    Semester: 2,
  },
  {
    StudentID: 5,
    UserID: 12,
    CurriculumID: 1,
    StudentName: "Kristelle Evangelista",
    YearLevel: 3,
    Semester: 2,
  },
];

// ============================================
// 8. PROFESSORS
// ============================================
export const mockProfessors: Professor[] = [
  {
    ProfessorID: 1,
    UserID: 2,
    DepartmentID: 1,
    ProfessorName: "Dr. Jennifer B. Enriquez",
    Specialization: "Department Chair",
  },
  {
    ProfessorID: 2,
    UserID: 3,
    DepartmentID: 1,
    ProfessorName: "Ruth Lagumbay",
    Specialization: "Secretary",
  },
  {
    ProfessorID: 3,
    UserID: 5,
    DepartmentID: 1,
    ProfessorName: "Engr. Jayson Carl Ferrer",
    Specialization: "Computer Engineering",
  },
  {
    ProfessorID: 4,
    UserID: 6,
    DepartmentID: 1,
    ProfessorName: "Engr. Berlim Limbauan",
    Specialization: "Computer Engineering",
  },
  {
    ProfessorID: 5,
    UserID: 7,
    DepartmentID: 1,
    ProfessorName: "Engr. Miko Gorospe",
    Specialization: "Computer Engineering",
  },
  {
    ProfessorID: 6,
    UserID: 13,
    DepartmentID: 1,
    ProfessorName: "Engr. Adrian Dave Ignacio",
    Specialization: "Computer Engineering",
  },
  {
    ProfessorID: 7,
    UserID: 14,
    DepartmentID: 1,
    ProfessorName: "Dr. Jennalyn N. Mindoro",
    Specialization: "Computer Engineering",
  },
  {
    ProfessorID: 8,
    UserID: 15,
    DepartmentID: 1,
    ProfessorName: "Engr. Fjordan Allego",
    Specialization: "Computer Engineering",
  },
];

// ============================================
// 9. PROFESSOR_COURSE (many-to-many)
// ============================================
export const mockProfessorCourses: ProfessorCourse[] = [
  { ProfessorCourseID: 1, ProfessorID: 1, CourseID: 1 },
  { ProfessorCourseID: 2, ProfessorID: 2, CourseID: 1 },
  { ProfessorCourseID: 3, ProfessorID: 3, CourseID: 1 },
  { ProfessorCourseID: 4, ProfessorID: 4, CourseID: 1 },
  { ProfessorCourseID: 5, ProfessorID: 5, CourseID: 1 },
  { ProfessorCourseID: 6, ProfessorID: 6, CourseID: 1 },
  { ProfessorCourseID: 7, ProfessorID: 7, CourseID: 1 },
  { ProfessorCourseID: 8, ProfessorID: 8, CourseID: 1 },
];

// ============================================
// 10. CONSULTATION_CATEGORIES
// ============================================
export const mockConsultationCategories: ConsultationCategory[] =
  [
    { CategoryID: 1, CategoryName: "Academic" },
    { CategoryID: 2, CategoryName: "Thesis / Research" },
    { CategoryID: 3, CategoryName: "Grade Inquiry" },
    { CategoryID: 4, CategoryName: "Career Guidance" },
    { CategoryID: 5, CategoryName: "Personal / Others" },
  ];

// ============================================
// 11. PROFESSOR_SCHEDULES
// ============================================
export const mockProfessorSchedules: ProfessorSchedule[] = [
  // Dr. Robert Garcia schedules
  {
    ScheduleID: 1,
    ProfessorID: 1,
    AvailableDate: "2026-03-03",
    StartTime: "09:00:00",
    EndTime: "10:00:00",
    AvailabilityStatus: "Open",
    CancellationReason: null,
    CancelledAt: null,
    CancelledBy: null,
  },
  {
    ScheduleID: 2,
    ProfessorID: 1,
    AvailableDate: "2026-03-03",
    StartTime: "10:00:00",
    EndTime: "11:00:00",
    AvailabilityStatus: "Booked",
    CancellationReason: null,
    CancelledAt: null,
    CancelledBy: null,
  },
  {
    ScheduleID: 3,
    ProfessorID: 1,
    AvailableDate: "2026-03-04",
    StartTime: "13:00:00",
    EndTime: "14:00:00",
    AvailabilityStatus: "Open",
    CancellationReason: null,
    CancelledAt: null,
    CancelledBy: null,
  },
  {
    ScheduleID: 4,
    ProfessorID: 1,
    AvailableDate: "2026-03-04",
    StartTime: "14:00:00",
    EndTime: "15:00:00",
    AvailabilityStatus: "Cancelled",
    CancellationReason: "Department meeting",
    CancelledAt: "2026-03-02T15:00:00Z",
    CancelledBy: 2,
  },
  // Prof. Lisa Mendoza schedules
  {
    ScheduleID: 5,
    ProfessorID: 2,
    AvailableDate: "2026-03-03",
    StartTime: "14:00:00",
    EndTime: "15:00:00",
    AvailabilityStatus: "Open",
    CancellationReason: null,
    CancelledAt: null,
    CancelledBy: null,
  },
  {
    ScheduleID: 6,
    ProfessorID: 2,
    AvailableDate: "2026-03-03",
    StartTime: "15:00:00",
    EndTime: "16:00:00",
    AvailabilityStatus: "Booked",
    CancellationReason: null,
    CancelledAt: null,
    CancelledBy: null,
  },
  {
    ScheduleID: 7,
    ProfessorID: 2,
    AvailableDate: "2026-03-05",
    StartTime: "10:00:00",
    EndTime: "11:00:00",
    AvailabilityStatus: "Open",
    CancellationReason: null,
    CancelledAt: null,
    CancelledBy: null,
  },
  // Dr. Carlos Ramos schedules
  {
    ScheduleID: 8,
    ProfessorID: 3,
    AvailableDate: "2026-03-03",
    StartTime: "11:00:00",
    EndTime: "12:00:00",
    AvailabilityStatus: "Open",
    CancellationReason: null,
    CancelledAt: null,
    CancelledBy: null,
  },
  {
    ScheduleID: 9,
    ProfessorID: 3,
    AvailableDate: "2026-03-04",
    StartTime: "09:00:00",
    EndTime: "10:00:00",
    AvailabilityStatus: "Booked",
    CancellationReason: null,
    CancelledAt: null,
    CancelledBy: null,
  },
  {
    ScheduleID: 10,
    ProfessorID: 3,
    AvailableDate: "2026-03-04",
    StartTime: "10:00:00",
    EndTime: "11:00:00",
    AvailabilityStatus: "Open",
    CancellationReason: null,
    CancelledAt: null,
    CancelledBy: null,
  },
];

// ============================================
// 12. CONSULTATION_REQUESTS
// ============================================
export const mockConsultationRequests: ConsultationRequest[] = [
  {
    RequestID: 1,
    StudentID: 1,
    ProfessorID: 1,
    ScheduleID: 2,
    AdminID: null,
    CategoryID: 1,
    SubjectID: 9,
    SpecificConcern:
      "Need help with Microprocessor assembly code",
    Status: "Approved",
    DateRequested: "2026-03-01T08:00:00Z",
    ConsultationDate: "2026-03-03",
    CancellationReason: null,
    CancelledBy: null,
    IsStudentNotified: true,
    NotifiedAt: "2026-03-01T08:05:00Z",
    RescheduledFromID: null,
  },
  {
    RequestID: 2,
    StudentID: 2,
    ProfessorID: 2,
    ScheduleID: 6,
    AdminID: 2,
    CategoryID: 2,
    SubjectID: null,
    SpecificConcern:
      "Thesis proposal discussion - Database optimization",
    Status: "Approved",
    DateRequested: "2026-02-28T10:30:00Z",
    ConsultationDate: "2026-03-03",
    CancellationReason: null,
    CancelledBy: null,
    IsStudentNotified: true,
    NotifiedAt: "2026-02-28T14:00:00Z",
    RescheduledFromID: null,
  },
  {
    RequestID: 3,
    StudentID: 5,
    ProfessorID: 3,
    ScheduleID: 9,
    AdminID: null,
    CategoryID: 3,
    SubjectID: 11,
    SpecificConcern: "Question about midterm exam grading",
    Status: "Completed",
    DateRequested: "2026-02-25T14:00:00Z",
    ConsultationDate: "2026-03-04",
    CancellationReason: null,
    CancelledBy: null,
    IsStudentNotified: true,
    NotifiedAt: "2026-02-25T14:10:00Z",
    RescheduledFromID: null,
  },
  {
    RequestID: 4,
    StudentID: 3,
    ProfessorID: 1,
    ScheduleID: 3,
    AdminID: null,
    CategoryID: 1,
    SubjectID: 4,
    SpecificConcern:
      "Clarification on pointers and dynamic memory",
    Status: "Pending",
    DateRequested: "2026-03-02T09:00:00Z",
    ConsultationDate: "2026-03-04",
    CancellationReason: null,
    CancelledBy: null,
    IsStudentNotified: false,
    NotifiedAt: null,
    RescheduledFromID: null,
  },
  {
    RequestID: 5,
    StudentID: 4,
    ProfessorID: 2,
    ScheduleID: 7,
    AdminID: null,
    CategoryID: 4,
    SubjectID: null,
    SpecificConcern: "Career advice for specialization choice",
    Status: "Pending",
    DateRequested: "2026-03-02T11:30:00Z",
    ConsultationDate: "2026-03-05",
    CancellationReason: null,
    CancelledBy: null,
    IsStudentNotified: false,
    NotifiedAt: null,
    RescheduledFromID: null,
  },
  {
    RequestID: 6,
    StudentID: 1,
    ProfessorID: 1,
    ScheduleID: 4,
    AdminID: 2,
    CategoryID: 1,
    SubjectID: 7,
    SpecificConcern: "Help with Karnaugh map simplification",
    Status: "Cancelled",
    DateRequested: "2026-03-01T16:00:00Z",
    ConsultationDate: "2026-03-04",
    CancellationReason: "Professor has department meeting",
    CancelledBy: 2,
    IsStudentNotified: true,
    NotifiedAt: "2026-03-02T15:05:00Z",
    RescheduledFromID: null,
  },
];

// ============================================
// 13. CONSULTATION_MINUTES
// ============================================
export const mockConsultationMinutes: ConsultationMinutes[] = [
  {
    MinutesID: 1,
    RequestID: 3,
    ProfessorID: 3,
    AttendanceConfirmed: true,
    TopicsDiscussed:
      "Discussed midterm exam grading rubric. Reviewed the network security questions and explained the expected answer format. Student understood the grading criteria.",
    ResolutionStatus: "Resolved",
    FollowUpRequired: false,
    FollowUpNotes: null,
    SubmittedAt: "2026-03-04T10:30:00Z",
    IsEditedAfterSubmission: false,
    EditedAt: null,
  },
];

// ============================================
// 14. NOTIFICATION_LOGS
// ============================================
export const mockNotificationLogs: NotificationLog[] = [
  {
    NotificationID: 1,
    RequestID: 1,
    RecipientUserID: 8,
    NotificationType: "Consultation Approved",
    Message:
      "Your consultation request with Dr. Robert Garcia has been approved for March 3, 2026 at 10:00 AM.",
    SentAt: "2026-03-01T08:05:00Z",
    DeliveredAt: "2026-03-01T08:05:30Z",
    ReadAt: "2026-03-01T08:10:00Z",
    Channel: "Email",
  },
  {
    NotificationID: 2,
    RequestID: 2,
    RecipientUserID: 9,
    NotificationType: "Consultation Approved",
    Message:
      "Your consultation request with Prof. Lisa Mendoza has been approved for March 3, 2026 at 3:00 PM.",
    SentAt: "2026-02-28T14:00:00Z",
    DeliveredAt: "2026-02-28T14:00:45Z",
    ReadAt: "2026-02-28T15:30:00Z",
    Channel: "Email",
  },
  {
    NotificationID: 3,
    RequestID: 3,
    RecipientUserID: 12,
    NotificationType: "Consultation Completed",
    Message:
      "Your consultation with Dr. Carlos Ramos has been completed. Minutes have been recorded.",
    SentAt: "2026-03-04T10:35:00Z",
    DeliveredAt: "2026-03-04T10:35:20Z",
    ReadAt: "2026-03-04T11:00:00Z",
    Channel: "Email",
  },
  {
    NotificationID: 4,
    RequestID: 6,
    RecipientUserID: 8,
    NotificationType: "Consultation Cancelled",
    Message:
      "Your consultation with Dr. Robert Garcia on March 4, 2026 at 2:00 PM has been cancelled. Reason: Professor has department meeting.",
    SentAt: "2026-03-02T15:05:00Z",
    DeliveredAt: "2026-03-02T15:05:15Z",
    ReadAt: "2026-03-02T16:00:00Z",
    Channel: "Email",
  },
];

// ============================================
// 15. AUDIT_LOGS
// ============================================
export const mockAuditLogs: AuditLog[] = [
  {
    AuditID: 1,
    UserID: 8,
    RequestID: 1,
    Action: "Created consultation request",
    OldValue: null,
    NewValue: JSON.stringify({
      ProfessorID: 1,
      CategoryID: 1,
      SubjectID: 9,
      ConsultationDate: "2026-03-03",
    }),
    Timestamp: "2026-03-01T08:00:00Z",
    IPAddress: "192.168.1.100",
  },
  {
    AuditID: 2,
    UserID: 5,
    RequestID: 1,
    Action: "Approved consultation request",
    OldValue: JSON.stringify({ Status: "Pending" }),
    NewValue: JSON.stringify({ Status: "Approved" }),
    Timestamp: "2026-03-01T08:05:00Z",
    IPAddress: "192.168.1.50",
  },
  {
    AuditID: 3,
    UserID: 2,
    RequestID: 2,
    Action: "Approved consultation request as admin",
    OldValue: JSON.stringify({
      Status: "Pending",
      AdminID: null,
    }),
    NewValue: JSON.stringify({
      Status: "Approved",
      AdminID: 2,
    }),
    Timestamp: "2026-02-28T14:00:00Z",
    IPAddress: "192.168.1.20",
  },
  {
    AuditID: 4,
    UserID: 7,
    RequestID: 3,
    Action: "Completed consultation and submitted minutes",
    OldValue: JSON.stringify({ Status: "Approved" }),
    NewValue: JSON.stringify({ Status: "Completed" }),
    Timestamp: "2026-03-04T10:30:00Z",
    IPAddress: "192.168.1.51",
  },
  {
    AuditID: 5,
    UserID: 2,
    RequestID: 6,
    Action: "Cancelled consultation request",
    OldValue: JSON.stringify({ Status: "Pending" }),
    NewValue: JSON.stringify({
      Status: "Cancelled",
      CancellationReason: "Professor has department meeting",
      CancelledBy: 2,
    }),
    Timestamp: "2026-03-02T15:00:00Z",
    IPAddress: "192.168.1.20",
  },
  {
    AuditID: 6,
    UserID: 2,
    RequestID: null,
    Action: "Created student account",
    OldValue: null,
    NewValue: JSON.stringify({
      UserID: 10,
      Email: "2511456@ceu.edu",
      RoleID: 1,
    }),
    Timestamp: "2025-06-15T09:00:00Z",
    IPAddress: "192.168.1.20",
  },
];

// ============================================
// HELPER FUNCTIONS TO GET JOINED DATA
// ============================================

export function getConsultationRequestsWithDetails(): ConsultationRequestWithDetails[] {
  return mockConsultationRequests.map((request) => {
    const student = mockStudents.find(
      (s) => s.StudentID === request.StudentID,
    );
    const professor = mockProfessors.find(
      (p) => p.ProfessorID === request.ProfessorID,
    );
    const category = mockConsultationCategories.find(
      (c) => c.CategoryID === request.CategoryID,
    );
    const subject = request.SubjectID
      ? mockCurriculumSubjects.find(
          (s) => s.SubjectID === request.SubjectID,
        )
      : null;
    const schedule = mockProfessorSchedules.find(
      (s) => s.ScheduleID === request.ScheduleID,
    );
    const studentUser = mockUserAccounts.find(
      (u) => u.UserID === student?.UserID,
    );
    const professorUser = mockUserAccounts.find(
      (u) => u.UserID === professor?.UserID,
    );
    const admin = request.AdminID
      ? mockUserAccounts.find(
          (u) => u.UserID === request.AdminID,
        )
      : null;
    const adminSecretary = admin
      ? mockSecretaryInfo.find((s) => s.UserID === admin.UserID)
      : null;

    return {
      ...request,
      StudentName: student?.StudentName || "Unknown Student",
      StudentEmail: studentUser?.Email || "",
      ProfessorName:
        professor?.ProfessorName || "Unknown Professor",
      ProfessorEmail: professorUser?.Email || "",
      CategoryName:
        category?.CategoryName || "Unknown Category",
      SubjectCode: subject?.SubjectCode || null,
      SubjectName: subject?.SubjectName || null,
      ScheduleStartTime: schedule?.StartTime || "",
      ScheduleEndTime: schedule?.EndTime || "",
      AdminName: admin
        ? mockSecretaryInfo.find(
            (s) => s.UserID === admin.UserID,
          )?.RoleType || "Secretary"
        : null,
    };
  });
}

export function getStudentsWithDetails(): StudentWithDetails[] {
  return mockStudents.map((student) => {
    const user = mockUserAccounts.find(
      (u) => u.UserID === student.UserID,
    );
    const curriculum = mockCurricula.find(
      (c) => c.CurriculumID === student.CurriculumID,
    );
    const course = curriculum
      ? mockCourses.find(
          (c) => c.CourseID === curriculum.CourseID,
        )
      : null;
    const department = course
      ? mockDepartments.find(
          (d) => d.DepartmentID === course.DepartmentID,
        )
      : null;

    return {
      ...student,
      Email: user?.Email || "",
      IsActive: user?.IsActive || false,
      CourseName: course?.CourseName || "Unknown Course",
      CourseCode: course?.CourseCode || "",
      DepartmentName:
        department?.DepartmentName || "Unknown Department",
      CurriculumYear: curriculum?.CurriculumYear || 0,
    };
  });
}

export function getProfessorsWithDetails(): ProfessorWithDetails[] {
  return mockProfessors.map((professor) => {
    const user = mockUserAccounts.find(
      (u) => u.UserID === professor.UserID,
    );
    const department = mockDepartments.find(
      (d) => d.DepartmentID === professor.DepartmentID,
    );
    const professorCourses = mockProfessorCourses
      .filter((pc) => pc.ProfessorID === professor.ProfessorID)
      .map((pc) => {
        const course = mockCourses.find(
          (c) => c.CourseID === pc.CourseID,
        );
        return course?.CourseCode || "";
      });

    return {
      ...professor,
      Email: user?.Email || "",
      IsActive: user?.IsActive || false,
      DepartmentName:
        department?.DepartmentName || "Unknown Department",
      Courses: professorCourses,
    };
  });
}

// Export named default for convenience
export const mockData = {
  roles: mockRoles,
  userAccounts: mockUserAccounts,
  secretaryInfo: mockSecretaryInfo,
  departments: mockDepartments,
  courses: mockCourses,
  curricula: mockCurricula,
  curriculumSubjects: mockCurriculumSubjects,
  students: mockStudents,
  professors: mockProfessors,
  professorCourses: mockProfessorCourses,
  consultationCategories: mockConsultationCategories,
  professorSchedules: mockProfessorSchedules,
  consultationRequests: mockConsultationRequests,
  consultationMinutes: mockConsultationMinutes,
  notificationLogs: mockNotificationLogs,
  auditLogs: mockAuditLogs,
};

// ============================================
// BACKWARD COMPATIBILITY EXPORTS
// These maintain compatibility with old component code
// ============================================

// Map SuperAdmin from USER_ACCOUNT
export const mockSuperAdmins = mockUserAccounts
  .filter((u) => u.RoleID === 4)
  .map((u) => ({
    superadmin_id: `sa${u.UserID}`,
    full_name: "Dr. Maria Santos", // From our data
    email: u.Email,
    password_hash: u.PasswordHash,
    account_status: u.IsActive
      ? ("Active" as const)
      : ("Inactive" as const),
    last_login: u.LastLoginAt,
    created_at: u.CreatedAt,
  }));

// Map Admins (Secretaries) from USER_ACCOUNT
export const mockAdmins = mockUserAccounts
  .filter((u) => u.RoleID === 3)
  .map((u) => {
    const secretaryInfo = mockSecretaryInfo.find(
      (s) => s.UserID === u.UserID,
    );
    return {
      admin_id: `admin${u.UserID}`,
      created_by: "sa1",
      full_name: secretaryInfo?.RoleType || "Secretary",
      email: u.Email,
      password_hash: u.PasswordHash,
      role_type: secretaryInfo?.RoleType || "Secretary",
      admin_level:
        secretaryInfo?.AdminLevel || ("Level 1" as const),
      account_status: u.IsActive
        ? ("Active" as const)
        : ("Inactive" as const),
      created_at: u.CreatedAt,
    };
  });

// Map Faculty (Professors) from PROFESSOR table
export const mockFaculty = mockProfessors.map((p) => {
  const user = mockUserAccounts.find(
    (u) => u.UserID === p.UserID,
  );
  const dept = mockDepartments.find(
    (d) => d.DepartmentID === p.DepartmentID,
  );
  return {
    faculty_id: `fac${p.ProfessorID}`,
    employee_number: `EMP-2021-00${p.ProfessorID}`,
    full_name: p.ProfessorName,
    institutional_email: user?.Email || "",
    password_hash: user?.PasswordHash || "",
    department: dept?.DepartmentName || "Unknown Department",
    default_status: "Available" as const,
    account_status: user?.IsActive
      ? ("Active" as const)
      : ("Inactive" as const),
    created_at: user?.CreatedAt || new Date().toISOString(),
  };
});

// Map ReasonCategory from CONSULTATION_CATEGORY
export const mockReasonCategories = [
  {
    reason_category_id: "rc1",
    category_name: "Academic" as const,
  },
  {
    reason_category_id: "rc2",
    category_name: "NonAcademic" as const,
  },
];

// Map Reasons from CONSULTATION_CATEGORY
export const mockReasons = mockConsultationCategories.map(
  (cat, index) => ({
    reason_id: `r${cat.CategoryID}`,
    reason_category_id:
      cat.CategoryName.includes("Academic") ||
      cat.CategoryName === "Thesis / Research" ||
      cat.CategoryName === "Grade Inquiry"
        ? "rc1"
        : "rc2",
    reason_title: cat.CategoryName,
    severity_level: (cat.CategoryName === "Grade Inquiry" ||
    cat.CategoryName === "Thesis / Research"
      ? "High"
      : cat.CategoryName.includes("Personal")
        ? "Moderate"
        : "Low") as "Low" | "Moderate" | "High",
    is_active: true,
  }),
);

// Map ConsultationMode
export const mockConsultationModes = [
  {
    mode_id: "mode1",
    mode_name: "FaceToFace" as const,
    is_active: true,
  },
  {
    mode_id: "mode2",
    mode_name: "Online" as const,
    is_active: true,
  },
  {
    mode_id: "mode3",
    mode_name: "OtherRequest" as const,
    is_active: true,
  },
];

// Map Consultations from CONSULTATION_REQUEST
export const mockConsultations = mockConsultationRequests.map(
  (req) => {
    const student = mockStudents.find(
      (s) => s.StudentID === req.StudentID,
    );
    const professor = mockProfessors.find(
      (p) => p.ProfessorID === req.ProfessorID,
    );
    const category = mockConsultationCategories.find(
      (c) => c.CategoryID === req.CategoryID,
    );
    const schedule = mockProfessorSchedules.find(
      (s) => s.ScheduleID === req.ScheduleID,
    );

    // Determine consultation type based on category
    const consultationType: "Academic" | "NonAcademic" =
      category?.CategoryName === "Academic" ||
      category?.CategoryName === "Thesis / Research" ||
      category?.CategoryName === "Grade Inquiry"
        ? "Academic"
        : "NonAcademic";

    return {
      consultation_id: `cons${req.RequestID}`,
      student_id: `stu${req.StudentID}`,
      faculty_id: `fac${req.ProfessorID}`,
      reason_id: `r${req.CategoryID}`,
      mode_id: "mode1", // Default to face-to-face
      other_mode_description: null,
      online_channel: null,
      reschedule_count: 0,
      requested_datetime_start: `${req.ConsultationDate}T${schedule?.StartTime || "09:00:00"}`,
      requested_datetime_end: `${req.ConsultationDate}T${schedule?.EndTime || "10:00:00"}`,
      consultation_type: consultationType,
      system_conflict_flag: false,
      status: mapConsultationStatus(req.Status),
      faculty_response_note: null,
      proposed_new_datetime: null,
      final_datetime_start:
        req.Status === "Approved" || req.Status === "Completed"
          ? `${req.ConsultationDate}T${schedule?.StartTime || "09:00:00"}`
          : null,
      final_datetime_end:
        req.Status === "Approved" || req.Status === "Completed"
          ? `${req.ConsultationDate}T${schedule?.EndTime || "10:00:00"}`
          : null,
      completion_notes: null,
      created_at: req.DateRequested,
      updated_at: req.DateRequested,
    };
  },
);

function mapConsultationStatus(
  erdStatus: string,
):
  | "PendingFaculty"
  | "FacultyAccepted"
  | "FacultyDeclined"
  | "WaitingAdminApproval"
  | "Approved"
  | "RescheduleProposed"
  | "Completed"
  | "Cancelled" {
  switch (erdStatus) {
    case "Pending":
      return "PendingFaculty";
    case "Approved":
      return "FacultyAccepted";
    case "Rejected":
      return "FacultyDeclined";
    case "Completed":
      return "Completed";
    case "Cancelled":
      return "Cancelled";
    case "Rescheduled":
      return "RescheduleProposed";
    default:
      return "PendingFaculty";
  }
}

// Map FacultyStatusOverrides (empty for now as ERD doesn't have this table)
export const mockFacultyStatusOverrides: any[] = [];

// Map ConsultationAnalytics (generate from consultation data)
export const mockConsultationAnalytics = mockStudents.map(
  (student, index) => {
    const studentConsultations =
      mockConsultationRequests.filter(
        (r) => r.StudentID === student.StudentID,
      );
    const academicCount = studentConsultations.filter((r) => {
      const cat = mockConsultationCategories.find(
        (c) => c.CategoryID === r.CategoryID,
      );
      return (
        cat?.CategoryName === "Academic" ||
        cat?.CategoryName === "Thesis / Research" ||
        cat?.CategoryName === "Grade Inquiry"
      );
    }).length;
    const nonacademicCount =
      studentConsultations.length - academicCount;

    return {
      analytics_id: `ana${index + 1}`,
      consultation_id: studentConsultations[0]
        ? `cons${studentConsultations[0].RequestID}`
        : "",
      student_total_consultations: studentConsultations.length,
      academic_count: academicCount,
      nonacademic_count: nonacademicCount,
      repeat_reason_flag: studentConsultations.length > 2,
      semester_frequency: studentConsultations.length,
      risk_level: (studentConsultations.length > 4
        ? "High"
        : studentConsultations.length > 2
          ? "Medium"
          : "Low") as "Low" | "Medium" | "High" | "Critical",
      system_generated_recommendation:
        studentConsultations.length > 3
          ? "Multiple consultations detected. Consider academic intervention."
          : "Student performance is satisfactory.",
      generated_at: new Date().toISOString(),
    };
  },
);