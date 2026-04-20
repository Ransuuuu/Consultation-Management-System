-- =============================================
-- DCMS VERSION 2.0 - COMPLETE DATABASE SCHEMA
-- Run this file once to set up your database
-- =============================================

CREATE DATABASE IF NOT EXISTS DCMS
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE DCMS;

-- -----------------------------------------------
-- 1. ROLE
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS ROLE (
    RoleID      INT AUTO_INCREMENT PRIMARY KEY,
    RoleName    VARCHAR(50)  NOT NULL,
    AccessLevel INT          NOT NULL
);

-- -----------------------------------------------
-- 2. USER_ACCOUNT
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS USER_ACCOUNT (
    UserID       INT AUTO_INCREMENT PRIMARY KEY,
    RoleID       INT          NOT NULL,
    Email        VARCHAR(100) NOT NULL UNIQUE,
    PasswordHash VARCHAR(255) NOT NULL,
    IsActive     BOOLEAN      DEFAULT TRUE,
    CreatedAt    DATETIME     DEFAULT CURRENT_TIMESTAMP,
    LastLoginAt  DATETIME,
    FOREIGN KEY (RoleID) REFERENCES ROLE(RoleID)
);

-- -----------------------------------------------
-- 3. DEPARTMENT
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS DEPARTMENT (
    DepartmentID   INT AUTO_INCREMENT PRIMARY KEY,
    DepartmentName VARCHAR(100) NOT NULL
);

-- -----------------------------------------------
-- 4. COURSE
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS COURSE (
    CourseID     INT AUTO_INCREMENT PRIMARY KEY,
    DepartmentID INT         NOT NULL,
    CourseName   VARCHAR(100) NOT NULL,
    CourseCode   VARCHAR(20)  NOT NULL,
    FOREIGN KEY (DepartmentID) REFERENCES DEPARTMENT(DepartmentID)
);

-- -----------------------------------------------
-- 5. CURRICULUM
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS CURRICULUM (
    CurriculumID   INT AUTO_INCREMENT PRIMARY KEY,
    CourseID       INT          NOT NULL,
    CurriculumYear YEAR         NOT NULL,
    Description    VARCHAR(255),
    FOREIGN KEY (CourseID) REFERENCES COURSE(CourseID)
);

-- -----------------------------------------------
-- 6. CURRICULUM_SUBJECT
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS CURRICULUM_SUBJECT (
    SubjectID    INT AUTO_INCREMENT PRIMARY KEY,
    CurriculumID INT         NOT NULL,
    SubjectCode  VARCHAR(20)  NOT NULL,
    SubjectName  VARCHAR(100) NOT NULL,
    YearLevel    INT          NOT NULL,
    Semester     INT          NOT NULL,
    FOREIGN KEY (CurriculumID) REFERENCES CURRICULUM(CurriculumID)
);

-- -----------------------------------------------
-- 7. STUDENT
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS STUDENT (
    StudentID    INT AUTO_INCREMENT PRIMARY KEY,
    UserID       INT          NOT NULL UNIQUE,
    CurriculumID INT          NOT NULL,
    StudentName  VARCHAR(100) NOT NULL,
    YearLevel    INT          NOT NULL,
    Semester     INT          NOT NULL,
    FOREIGN KEY (UserID)       REFERENCES USER_ACCOUNT(UserID),
    FOREIGN KEY (CurriculumID) REFERENCES CURRICULUM(CurriculumID)
);

-- -----------------------------------------------
-- 8. PROFESSOR
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS PROFESSOR (
    ProfessorID     INT AUTO_INCREMENT PRIMARY KEY,
    UserID          INT          NOT NULL UNIQUE,
    DepartmentID    INT          NOT NULL,
    ProfessorName   VARCHAR(100) NOT NULL,
    Specialization  VARCHAR(100),
    FOREIGN KEY (UserID)       REFERENCES USER_ACCOUNT(UserID),
    FOREIGN KEY (DepartmentID) REFERENCES DEPARTMENT(DepartmentID)
);

-- -----------------------------------------------
-- 9. SECRETARY_INFO (for admin level tracking)
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS SECRETARY_INFO (
    SecretaryInfoID INT AUTO_INCREMENT PRIMARY KEY,
    UserID          INT         NOT NULL UNIQUE,
    AdminLevel      VARCHAR(20) NOT NULL DEFAULT 'Level 1',
    RoleType        VARCHAR(50) NOT NULL DEFAULT 'Secretary',
    FOREIGN KEY (UserID) REFERENCES USER_ACCOUNT(UserID)
);

-- -----------------------------------------------
-- 10. PROFESSOR_COURSE
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS PROFESSOR_COURSE (
    ProfessorCourseID INT AUTO_INCREMENT PRIMARY KEY,
    ProfessorID       INT NOT NULL,
    CourseID          INT NOT NULL,
    FOREIGN KEY (ProfessorID) REFERENCES PROFESSOR(ProfessorID),
    FOREIGN KEY (CourseID)    REFERENCES COURSE(CourseID)
);

-- -----------------------------------------------
-- 11. CONSULTATION_CATEGORY
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS CONSULTATION_CATEGORY (
    CategoryID   INT AUTO_INCREMENT PRIMARY KEY,
    CategoryName VARCHAR(50) NOT NULL
);

-- -----------------------------------------------
-- 12. PROFESSOR_SCHEDULE
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS PROFESSOR_SCHEDULE (
    ScheduleID          INT AUTO_INCREMENT PRIMARY KEY,
    ProfessorID         INT          NOT NULL,
    AvailableDate       DATE         NOT NULL,
    StartTime           TIME         NOT NULL,
    EndTime             TIME         NOT NULL,
    AvailabilityStatus  VARCHAR(30)  DEFAULT 'Open',
    CancellationReason  VARCHAR(255),
    CancelledAt         DATETIME,
    CancelledBy         INT,
    FOREIGN KEY (ProfessorID) REFERENCES PROFESSOR(ProfessorID),
    FOREIGN KEY (CancelledBy) REFERENCES USER_ACCOUNT(UserID)
);

-- -----------------------------------------------
-- 13. CONSULTATION_REQUEST
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS CONSULTATION_REQUEST (
    RequestID          INT AUTO_INCREMENT PRIMARY KEY,
    StudentID          INT          NOT NULL,
    ProfessorID        INT          NOT NULL,
    ScheduleID         INT          NOT NULL,
    AdminID            INT,
    CategoryID         INT          NOT NULL,
    SubjectID          INT,
    SpecificConcern    VARCHAR(255),
    Status             VARCHAR(30)  DEFAULT 'Pending',
    DateRequested      DATETIME     DEFAULT CURRENT_TIMESTAMP,
    ConsultationDate   DATE         NOT NULL,
    CancellationReason VARCHAR(255),
    CancelledBy        INT,
    IsStudentNotified  BOOLEAN      DEFAULT FALSE,
    NotifiedAt         DATETIME,
    RescheduledFromID  INT,
    FOREIGN KEY (StudentID)         REFERENCES STUDENT(StudentID),
    FOREIGN KEY (ProfessorID)       REFERENCES PROFESSOR(ProfessorID),
    FOREIGN KEY (ScheduleID)        REFERENCES PROFESSOR_SCHEDULE(ScheduleID),
    FOREIGN KEY (AdminID)           REFERENCES USER_ACCOUNT(UserID),
    FOREIGN KEY (CategoryID)        REFERENCES CONSULTATION_CATEGORY(CategoryID),
    FOREIGN KEY (SubjectID)         REFERENCES CURRICULUM_SUBJECT(SubjectID),
    FOREIGN KEY (CancelledBy)       REFERENCES USER_ACCOUNT(UserID),
    FOREIGN KEY (RescheduledFromID) REFERENCES CONSULTATION_REQUEST(RequestID)
);

-- -----------------------------------------------
-- 14. CONSULTATION_MINUTES
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS CONSULTATION_MINUTES (
    MinutesID              INT AUTO_INCREMENT PRIMARY KEY,
    RequestID              INT      NOT NULL UNIQUE,
    ProfessorID            INT      NOT NULL,
    AttendanceConfirmed    BOOLEAN  NOT NULL,
    TopicsDiscussed        TEXT     NOT NULL,
    ResolutionStatus       VARCHAR(30) NOT NULL,
    FollowUpRequired       BOOLEAN  DEFAULT FALSE,
    FollowUpNotes          TEXT,
    SubmittedAt            DATETIME DEFAULT CURRENT_TIMESTAMP,
    IsEditedAfterSubmission BOOLEAN DEFAULT FALSE,
    EditedAt               DATETIME,
    FOREIGN KEY (RequestID)   REFERENCES CONSULTATION_REQUEST(RequestID),
    FOREIGN KEY (ProfessorID) REFERENCES PROFESSOR(ProfessorID)
);

-- -----------------------------------------------
-- 15. NOTIFICATION_LOG
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS NOTIFICATION_LOG (
    NotificationID   INT AUTO_INCREMENT PRIMARY KEY,
    RequestID        INT          NOT NULL,
    RecipientUserID  INT          NOT NULL,
    NotificationType VARCHAR(50)  NOT NULL,
    Message          TEXT         NOT NULL,
    SentAt           DATETIME     DEFAULT CURRENT_TIMESTAMP,
    DeliveredAt      DATETIME,
    ReadAt           DATETIME,
    Channel          VARCHAR(20)  NOT NULL DEFAULT 'System',
    FOREIGN KEY (RequestID)       REFERENCES CONSULTATION_REQUEST(RequestID),
    FOREIGN KEY (RecipientUserID) REFERENCES USER_ACCOUNT(UserID)
);

-- -----------------------------------------------
-- 16. AUDIT_LOG
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS AUDIT_LOG (
    AuditID   INT AUTO_INCREMENT PRIMARY KEY,
    UserID    INT          NOT NULL,
    RequestID INT,
    Action    VARCHAR(100) NOT NULL,
    OldValue  TEXT,
    NewValue  TEXT,
    Timestamp DATETIME     DEFAULT CURRENT_TIMESTAMP,
    IPAddress VARCHAR(45),
    FOREIGN KEY (UserID)    REFERENCES USER_ACCOUNT(UserID),
    FOREIGN KEY (RequestID) REFERENCES CONSULTATION_REQUEST(RequestID)
);

-- -----------------------------------------------
-- 17. REASON_META
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS REASON_META (
    CategoryID          INT PRIMARY KEY,
    ReasonCategoryName  VARCHAR(30) NOT NULL DEFAULT 'Academic',
    SeverityLevel       VARCHAR(20) NOT NULL DEFAULT 'Moderate',
    IsActive            BOOLEAN     NOT NULL DEFAULT TRUE,
    FOREIGN KEY (CategoryID) REFERENCES CONSULTATION_CATEGORY(CategoryID)
);

-- -----------------------------------------------
-- 18. FACULTY_STATUS_OVERRIDE
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS FACULTY_STATUS_OVERRIDE (
    OverrideID      INT AUTO_INCREMENT PRIMARY KEY,
    ProfessorID     INT          NOT NULL,
    StatusType      VARCHAR(50)  NOT NULL,
    StartDateTime   DATETIME     NOT NULL,
    EndDateTime     DATETIME     NOT NULL,
    Remarks         VARCHAR(255),
    ApprovalStatus  VARCHAR(30)  NOT NULL DEFAULT 'Pending',
    ReviewedBy      INT,
    ReviewedAt      DATETIME,
    CreatedBy       INT          NOT NULL,
    CreatedAt       DATETIME     DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ProfessorID) REFERENCES PROFESSOR(ProfessorID),
    FOREIGN KEY (ReviewedBy) REFERENCES USER_ACCOUNT(UserID),
    FOREIGN KEY (CreatedBy) REFERENCES USER_ACCOUNT(UserID)
);

-- -----------------------------------------------
-- INDEXES for performance
-- -----------------------------------------------
CREATE INDEX idx_user_email            ON USER_ACCOUNT(Email);
CREATE INDEX idx_user_role             ON USER_ACCOUNT(RoleID);
CREATE INDEX idx_student_user          ON STUDENT(UserID);
CREATE INDEX idx_professor_user        ON PROFESSOR(UserID);
CREATE INDEX idx_schedule_professor    ON PROFESSOR_SCHEDULE(ProfessorID);
CREATE INDEX idx_schedule_date         ON PROFESSOR_SCHEDULE(AvailableDate);
CREATE INDEX idx_schedule_status       ON PROFESSOR_SCHEDULE(AvailabilityStatus);
CREATE INDEX idx_request_student       ON CONSULTATION_REQUEST(StudentID);
CREATE INDEX idx_request_professor     ON CONSULTATION_REQUEST(ProfessorID);
CREATE INDEX idx_request_status        ON CONSULTATION_REQUEST(Status);
CREATE INDEX idx_request_date          ON CONSULTATION_REQUEST(ConsultationDate);
CREATE INDEX idx_notification_recipient ON NOTIFICATION_LOG(RecipientUserID);
CREATE INDEX idx_notification_read     ON NOTIFICATION_LOG(ReadAt);
CREATE INDEX idx_audit_user            ON AUDIT_LOG(UserID);
CREATE INDEX idx_audit_timestamp       ON AUDIT_LOG(Timestamp);
