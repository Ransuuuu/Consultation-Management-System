// Type definitions matching the ERD structure from DCMS VERSION 2.0

// ============================================
// CORE TABLES
// ============================================

// 1. ROLE
export interface Role {
  RoleID: number;
  RoleName: string;
  AccessLevel: number;
}

// 2. USER_ACCOUNT
export interface UserAccount {
  UserID: number;
  RoleID: number;
  Email: string;
  PasswordHash: string;
  IsActive: boolean;
  CreatedAt: string;
  LastLoginAt: string | null;
}

// 3. DEPARTMENT
export interface Department {
  DepartmentID: number;
  DepartmentName: string;
}

// 4. COURSE
export interface Course {
  CourseID: number;
  DepartmentID: number;
  CourseName: string;
  CourseCode: string;
}

// 5. CURRICULUM
export interface Curriculum {
  CurriculumID: number;
  CourseID: number;
  CurriculumYear: number;
  Description: string | null;
}

// 6. CURRICULUM_SUBJECT
export interface CurriculumSubject {
  SubjectID: number;
  CurriculumID: number;
  SubjectCode: string;
  SubjectName: string;
  YearLevel: number;
  Semester: number;
}

// 7. STUDENT
export interface Student {
  StudentID: number;
  UserID: number;
  CurriculumID: number;
  StudentName: string;
  YearLevel: number;
  Semester: number;
}

// 8. PROFESSOR
export interface Professor {
  ProfessorID: number;
  UserID: number;
  DepartmentID: number;
  ProfessorName: string;
  Specialization: string | null;
}

// 9. PROFESSOR_COURSE
export interface ProfessorCourse {
  ProfessorCourseID: number;
  ProfessorID: number;
  CourseID: number;
}

// 10. CONSULTATION_CATEGORY
export interface ConsultationCategory {
  CategoryID: number;
  CategoryName: string;
}

// 11. PROFESSOR_SCHEDULE
export interface ProfessorSchedule {
  ScheduleID: number;
  ProfessorID: number;
  AvailableDate: string;
  StartTime: string;
  EndTime: string;
  AvailabilityStatus: string;
  CancellationReason: string | null;
  CancelledAt: string | null;
  CancelledBy: number | null;
}

// 12. CONSULTATION_REQUEST
export type ConsultationStatus =
  | "Pending"
  | "Approved"
  | "Rejected"
  | "Completed"
  | "Cancelled"
  | "Rescheduled";

export interface ConsultationRequest {
  RequestID: number;
  StudentID: number;
  ProfessorID: number;
  ScheduleID: number;
  AdminID: number | null;
  CategoryID: number;
  SubjectID: number | null;
  SpecificConcern: string | null;
  Status: ConsultationStatus;
  DateRequested: string;
  ConsultationDate: string;
  CancellationReason: string | null;
  CancelledBy: number | null;
  IsStudentNotified: boolean;
  NotifiedAt: string | null;
  RescheduledFromID: number | null;
}

// 13. CONSULTATION_MINUTES
export interface ConsultationMinutes {
  MinutesID: number;
  RequestID: number;
  ProfessorID: number;
  AttendanceConfirmed: boolean;
  TopicsDiscussed: string;
  ResolutionStatus: string;
  FollowUpRequired: boolean;
  FollowUpNotes: string | null;
  SubmittedAt: string;
  IsEditedAfterSubmission: boolean;
  EditedAt: string | null;
}

// 14. NOTIFICATION_LOG
export interface NotificationLog {
  NotificationID: number;
  RequestID: number;
  RecipientUserID: number;
  NotificationType: string;
  Message: string;
  SentAt: string;
  DeliveredAt: string | null;
  ReadAt: string | null;
  Channel: string;
}

// 15. AUDIT_LOG
export interface AuditLog {
  AuditID: number;
  UserID: number;
  RequestID: number | null;
  Action: string;
  OldValue: string | null;
  NewValue: string | null;
  Timestamp: string;
  IPAddress: string | null;
}

// ============================================
// EXTENDED TYPES WITH JOINED DATA FOR UI
// ============================================

export interface ConsultationRequestWithDetails
  extends ConsultationRequest {
  StudentName: string;
  StudentEmail: string;
  ProfessorName: string;
  ProfessorEmail: string;
  CategoryName: string;
  SubjectCode: string | null;
  SubjectName: string | null;
  ScheduleStartTime: string;
  ScheduleEndTime: string;
  AdminName: string | null;
}

export interface StudentWithDetails extends Student {
  Email: string;
  IsActive: boolean;
  CourseName: string;
  CourseCode: string;
  DepartmentName: string;
  CurriculumYear: number;
}

export interface ProfessorWithDetails extends Professor {
  Email: string;
  IsActive: boolean;
  DepartmentName: string;
  Courses: string[];
}

export interface ProfessorScheduleWithDetails
  extends ProfessorSchedule {
  ProfessorName: string;
  ProfessorEmail: string;
  CancelledByName: string | null;
}

// ============================================
// HELPER TYPES
// ============================================

export type UserRole =
  | "Student"
  | "Professor"
  | "Secretary"
  | "SuperAdmin";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthUser {
  UserID: number;
  Email: string;
  RoleName: UserRole;
  AccessLevel: number;
  DisplayName: string;
  IsActive: boolean;
}

// Admin Level for Secretary role hierarchy
export type AdminLevel = "Level 1" | "Level 2" | "Level 3";

// Secretary extended information (stored in a separate table or as metadata)
export interface SecretaryInfo {
  UserID: number;
  AdminLevel: AdminLevel;
  RoleType: string; // e.g., "Department Head", "Academic Coordinator"
}

// ============================================
// BACKWARD-COMPATIBILITY TYPES FOR DASHBOARDS
// ============================================

export type ConsultationType = "Academic" | "NonAcademic";
export type ModeType = "FaceToFace" | "Online" | "OtherRequest";
export type SeverityLevel =
  | "Low"
  | "Moderate"
  | "High"
  | "Critical";
export type ReasonCategoryType = "Academic" | "NonAcademic";
export type AccountStatus = "Active" | "Inactive";

export interface Reason {
  reason_id: string;
  reason_category_id: string;
  reason_title: string;
  severity_level: SeverityLevel;
  is_active: boolean;
}

export interface Consultation {
  consultation_id: string;
  student_id: string;
  faculty_id: string;
  reason_id: string;
  mode_id: string;
  requested_datetime_start: string;
  requested_datetime_end: string;
  approved_datetime_start?: string | null;
  approved_datetime_end?: string | null;
  actual_datetime_start?: string | null;
  actual_datetime_end?: string | null;
  status:
    | "PendingFaculty"
    | "FacultyAccepted"
    | "FacultyDeclined"
    | "WaitingAdminApproval"
    | "Approved"
    | "RescheduleProposed"
    | "Completed"
    | "Cancelled";
  consultation_type: ConsultationType;
  other_mode_description?: string | null;
  other_reason_description?: string | null;
  online_channel: string | null;
  reschedule_count: number;
  system_conflict_flag?: boolean;
  faculty_response_note?: string | null;
  student_response_note?: string | null;
  student_rating?: number | null;
  student_feedback?: string | null;
  faculty_narrative?: string | null;
  proposed_new_datetime?: string | null;
  final_datetime_start?: string | null;
  final_datetime_end?: string | null;
  completion_notes?: string | null;
  student_description?: string | null;
  responded_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Admin {
  admin_id: string;
  full_name: string;
  email: string;
  role_type: string;
  admin_level: AdminLevel;
  account_status: AccountStatus;
  created_at: string;
}

export interface Faculty {
  faculty_id: string;
  employee_number: string;
  full_name: string;
  institutional_email: string;
  department: string;
  default_status: string;
  account_status: AccountStatus;
  created_at?: string;
}