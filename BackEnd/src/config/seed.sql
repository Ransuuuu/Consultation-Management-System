-- =============================================
-- DCMS - SEED DATA (mirrors mockData.ts exactly)
-- Run AFTER schema.sql
-- =============================================

USE DCMS;

-- -----------------------------------------------
-- ROLES
-- -----------------------------------------------
INSERT INTO ROLE (RoleID, RoleName, AccessLevel) VALUES
(1, 'Student',    1),
(2, 'Professor',  2),
(3, 'Secretary',  3),
(4, 'SuperAdmin', 4);

-- -----------------------------------------------
-- DEPARTMENTS
-- -----------------------------------------------
INSERT INTO DEPARTMENT (DepartmentID, DepartmentName) VALUES
(1, 'College of Engineering'),
(2, 'College of Education'),
(3, 'College of Business');

-- -----------------------------------------------
-- COURSES
-- -----------------------------------------------
INSERT INTO COURSE (CourseID, DepartmentID, CourseName, CourseCode) VALUES
(1, 1, 'BS Computer Engineering',  'BSCpE'),
(2, 1, 'BS Information Technology','BSIT'),
(3, 2, 'BS Education',             'BSED');

-- -----------------------------------------------
-- CURRICULUM
-- -----------------------------------------------
INSERT INTO CURRICULUM (CurriculumID, CourseID, CurriculumYear, Description) VALUES
(1, 1, 2023, 'BSCpE Curriculum 2023'),
(2, 1, 2024, 'BSCpE Curriculum 2024 - Updated with AI/ML courses'),
(3, 2, 2023, 'BSIT Curriculum 2023');

-- -----------------------------------------------
-- CURRICULUM_SUBJECT
-- -----------------------------------------------
INSERT INTO CURRICULUM_SUBJECT (SubjectID, CurriculumID, SubjectCode, SubjectName, YearLevel, Semester) VALUES
-- BSCpE 2024 - 1st Year
(1,  2, 'CPE101',  'Introduction to Computer Engineering', 1, 1),
(2,  2, 'MATH101', 'Calculus 1',                          1, 1),
(3,  2, 'PHYS101', 'Physics for Engineers',               1, 1),
(4,  2, 'CPE102',  'Computer Programming 1',              1, 2),
(5,  2, 'MATH102', 'Calculus 2',                          1, 2),
-- BSCpE 2024 - 2nd Year
(6,  2, 'CPE201',  'Data Structures and Algorithms',      2, 1),
(7,  2, 'CPE202',  'Digital Logic Design',                2, 1),
(8,  2, 'CPE203',  'Object-Oriented Programming',         2, 2),
(9,  2, 'CPE204',  'Microprocessor Systems',              2, 2),
-- BSCpE 2024 - 3rd Year
(10, 2, 'CPE301',  'Database Management Systems',         3, 1),
(11, 2, 'CPE302',  'Computer Networks',                   3, 1),
(12, 2, 'CPE303',  'Software Engineering',                3, 2),
(13, 2, 'CPE304',  'Embedded Systems',                    3, 2),
-- BSCpE 2024 - 4th Year
(14, 2, 'CPE401',  'CpE Design Project 1',                4, 1),
(15, 2, 'CPE402',  'CpE Design Project 2',                4, 2);

-- -----------------------------------------------
-- CONSULTATION_CATEGORY
-- -----------------------------------------------
INSERT INTO CONSULTATION_CATEGORY (CategoryID, CategoryName) VALUES
(1, 'Academic'),
(2, 'Thesis / Research'),
(3, 'Grade Inquiry'),
(4, 'Career Guidance'),
(5, 'Personal / Others');

-- -----------------------------------------------
-- REASON_META
-- -----------------------------------------------
INSERT INTO REASON_META (CategoryID, ReasonCategoryName, SeverityLevel, IsActive) VALUES
(1, 'Academic',    'Low',      TRUE),
(2, 'Academic',    'High',     TRUE),
(3, 'Academic',    'High',     TRUE),
(4, 'NonAcademic', 'Moderate', TRUE),
(5, 'NonAcademic', 'Moderate', TRUE);

-- -----------------------------------------------
-- USER_ACCOUNT
-- All passwords = "Password123!" (bcrypt hash below)
-- -----------------------------------------------
INSERT INTO USER_ACCOUNT (UserID, RoleID, Email, PasswordHash, IsActive, CreatedAt, LastLoginAt) VALUES
-- SuperAdmin
(1,  4, 'maria.santos@tip.edu.ph',     '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', TRUE, '2025-01-01 00:00:00', '2026-03-02 08:00:00'),
-- Secretaries
(2,  3, 'jennifer.enriquez@tip.edu.ph','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', TRUE, '2025-01-15 00:00:00', '2026-03-01 09:00:00'),
(3,  3, 'ruth.lagumbay@tip.edu.ph',    '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', TRUE, '2025-01-15 00:00:00', '2026-02-28 10:00:00'),
(4,  3, 'mark.santos@tip.edu.ph',      '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', TRUE, '2025-01-15 00:00:00', '2026-02-27 11:00:00'),
-- Professors
(5,  2, 'jayson.ferrer@tip.edu.ph',    '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', TRUE, '2025-02-01 00:00:00', '2026-03-02 07:30:00'),
(6,  2, 'berlim.limbauan@tip.edu.ph',  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', TRUE, '2025-02-01 00:00:00', '2026-03-01 08:45:00'),
(7,  2, 'miko.gorospe@tip.edu.ph',     '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', TRUE, '2025-02-01 00:00:00', '2026-03-02 09:15:00'),
(13, 2, 'adrian.ignacio@tip.edu.ph',   '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', TRUE, '2025-02-01 00:00:00', '2026-03-02 09:15:00'),
(14, 2, 'jennalyn.mindoro@tip.edu.ph', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', TRUE, '2025-02-01 00:00:00', '2026-03-02 09:15:00'),
(15, 2, 'fjordan.allego@tip.edu.ph',   '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', TRUE, '2025-02-01 00:00:00', '2026-03-02 09:15:00'),
-- Students
(8,  1, '2410595@tip.edu.ph',  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', TRUE, '2024-06-15 00:00:00', '2026-03-02 06:00:00'),
(9,  1, '2411234@tip.edu.ph',  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', TRUE, '2024-06-15 00:00:00', '2026-03-01 14:30:00'),
(10, 1, '2511456@tip.edu.ph',  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', TRUE, '2025-06-15 00:00:00', '2026-03-02 10:00:00'),
(11, 1, '2512789@tip.edu.ph',  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', TRUE, '2025-06-15 00:00:00', '2026-02-28 16:20:00'),
(12, 1, '2313567@tip.edu.ph',  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', TRUE, '2023-06-15 00:00:00', '2026-03-01 11:45:00');

-- -----------------------------------------------
-- SECRETARY_INFO
-- -----------------------------------------------
INSERT INTO SECRETARY_INFO (UserID, AdminLevel, RoleType) VALUES
(2, 'Level 1', 'Department Chair'),
(3, 'Level 2', 'Secretary'),
(4, 'Level 3', 'Program Coordinator');

-- -----------------------------------------------
-- PROFESSOR
-- -----------------------------------------------
INSERT INTO PROFESSOR (ProfessorID, UserID, DepartmentID, ProfessorName, Specialization) VALUES
(1, 2,  1, 'Dr. Jennifer B. Enriquez',  'Department Chair'),
(2, 3,  1, 'Ruth Lagumbay',             'Secretary'),
(3, 5,  1, 'Engr. Jayson Carl Ferrer',  'Computer Engineering'),
(4, 6,  1, 'Engr. Berlim Limbauan',     'Computer Engineering'),
(5, 7,  1, 'Engr. Miko Gorospe',        'Computer Engineering'),
(6, 13, 1, 'Engr. Adrian Dave Ignacio', 'Computer Engineering'),
(7, 14, 1, 'Dr. Jennalyn N. Mindoro',   'Computer Engineering'),
(8, 15, 1, 'Engr. Fjordan Allego',      'Computer Engineering');

-- -----------------------------------------------
-- STUDENT
-- -----------------------------------------------
INSERT INTO STUDENT (StudentID, UserID, CurriculumID, StudentName, YearLevel, Semester) VALUES
(1, 8,  2, 'Lance Kelly Manlangit', 2, 2),
(2, 9,  2, 'Jarren Gatdula',        2, 2),
(3, 10, 2, 'Venn Laurence Ruga',    1, 2),
(4, 11, 2, 'Ernest Ponce',          1, 2),
(5, 12, 1, 'Kristelle Evangelista', 3, 2);

-- -----------------------------------------------
-- PROFESSOR_COURSE
-- -----------------------------------------------
INSERT INTO PROFESSOR_COURSE (ProfessorCourseID, ProfessorID, CourseID) VALUES
(1, 1, 1),(2, 2, 1),(3, 3, 1),(4, 4, 1),
(5, 5, 1),(6, 6, 1),(7, 7, 1),(8, 8, 1);

-- -----------------------------------------------
-- PROFESSOR_SCHEDULE
-- -----------------------------------------------
INSERT INTO PROFESSOR_SCHEDULE (ScheduleID, ProfessorID, AvailableDate, StartTime, EndTime, AvailabilityStatus, CancellationReason, CancelledAt, CancelledBy) VALUES
(1,  1, '2026-03-03', '09:00:00', '10:00:00', 'Open',      NULL,                      NULL,                  NULL),
(2,  1, '2026-03-03', '10:00:00', '11:00:00', 'Booked',    NULL,                      NULL,                  NULL),
(3,  1, '2026-03-04', '13:00:00', '14:00:00', 'Open',      NULL,                      NULL,                  NULL),
(4,  1, '2026-03-04', '14:00:00', '15:00:00', 'Cancelled', 'Department meeting',      '2026-03-02 15:00:00', 2),
(5,  2, '2026-03-03', '14:00:00', '15:00:00', 'Open',      NULL,                      NULL,                  NULL),
(6,  2, '2026-03-03', '15:00:00', '16:00:00', 'Booked',    NULL,                      NULL,                  NULL),
(7,  2, '2026-03-05', '10:00:00', '11:00:00', 'Open',      NULL,                      NULL,                  NULL),
(8,  3, '2026-03-03', '11:00:00', '12:00:00', 'Open',      NULL,                      NULL,                  NULL),
(9,  3, '2026-03-04', '09:00:00', '10:00:00', 'Booked',    NULL,                      NULL,                  NULL),
(10, 3, '2026-03-04', '10:00:00', '11:00:00', 'Open',      NULL,                      NULL,                  NULL);

-- -----------------------------------------------
-- CONSULTATION_REQUEST
-- -----------------------------------------------
INSERT INTO CONSULTATION_REQUEST
(RequestID, StudentID, ProfessorID, ScheduleID, AdminID, CategoryID, SubjectID,
 SpecificConcern, Status, DateRequested, ConsultationDate,
 CancellationReason, CancelledBy, IsStudentNotified, NotifiedAt, RescheduledFromID)
VALUES
(1, 1, 1, 2, NULL, 1, 9,    'Need help with Microprocessor assembly code',         'Approved',   '2026-03-01 08:00:00', '2026-03-03', NULL,                              NULL, TRUE,  '2026-03-01 08:05:00', NULL),
(2, 2, 2, 6, 2,    2, NULL, 'Thesis proposal discussion - Database optimization',  'Approved',   '2026-02-28 10:30:00', '2026-03-03', NULL,                              NULL, TRUE,  '2026-02-28 14:00:00', NULL),
(3, 5, 3, 9, NULL, 3, 11,   'Question about midterm exam grading',                 'Completed',  '2026-02-25 14:00:00', '2026-03-04', NULL,                              NULL, TRUE,  '2026-02-25 14:10:00', NULL),
(4, 3, 1, 3, NULL, 1, 4,    'Clarification on pointers and dynamic memory',        'Pending',    '2026-03-02 09:00:00', '2026-03-04', NULL,                              NULL, FALSE, NULL,                  NULL),
(5, 4, 2, 7, NULL, 4, NULL, 'Career advice for specialization choice',             'Pending',    '2026-03-02 11:30:00', '2026-03-05', NULL,                              NULL, FALSE, NULL,                  NULL),
(6, 1, 1, 4, 2,    1, 7,    'Help with Karnaugh map simplification',               'Cancelled',  '2026-03-01 16:00:00', '2026-03-04', 'Professor has department meeting', 2,    TRUE,  '2026-03-02 15:05:00', NULL);

-- -----------------------------------------------
-- CONSULTATION_MINUTES
-- -----------------------------------------------
INSERT INTO CONSULTATION_MINUTES
(MinutesID, RequestID, ProfessorID, AttendanceConfirmed, TopicsDiscussed, ResolutionStatus,
 FollowUpRequired, FollowUpNotes, SubmittedAt, IsEditedAfterSubmission, EditedAt)
VALUES
(1, 3, 3, TRUE,
 'Discussed midterm exam grading rubric. Reviewed the network security questions and explained the expected answer format. Student understood the grading criteria.',
 'Resolved', FALSE, NULL, '2026-03-04 10:30:00', FALSE, NULL);

-- -----------------------------------------------
-- NOTIFICATION_LOG
-- -----------------------------------------------
INSERT INTO NOTIFICATION_LOG
(NotificationID, RequestID, RecipientUserID, NotificationType, Message, SentAt, DeliveredAt, ReadAt, Channel)
VALUES
(1, 1, 8, 'Consultation Approved',
 'Your consultation request with Dr. Jennifer B. Enriquez has been approved for March 3, 2026 at 10:00 AM.',
 '2026-03-01 08:05:00', '2026-03-01 08:05:30', '2026-03-01 08:10:00', 'System'),
(2, 2, 9, 'Consultation Approved',
 'Your consultation request with Ruth Lagumbay has been approved for March 3, 2026 at 3:00 PM.',
 '2026-02-28 14:00:00', '2026-02-28 14:00:45', '2026-02-28 15:30:00', 'System'),
(3, 3, 12, 'Consultation Completed',
 'Your consultation with Engr. Jayson Carl Ferrer has been completed. Minutes have been recorded.',
 '2026-03-04 10:35:00', '2026-03-04 10:35:20', '2026-03-04 11:00:00', 'System'),
(4, 6, 8, 'Consultation Cancelled',
 'Your consultation with Dr. Jennifer B. Enriquez on March 4, 2026 at 2:00 PM has been cancelled. Reason: Professor has department meeting.',
 '2026-03-02 15:05:00', '2026-03-02 15:05:15', '2026-03-02 16:00:00', 'System');

-- -----------------------------------------------
-- AUDIT_LOG
-- -----------------------------------------------
INSERT INTO AUDIT_LOG (AuditID, UserID, RequestID, Action, OldValue, NewValue, Timestamp, IPAddress) VALUES
(1, 8,  1,    'Created consultation request',          NULL,                                  '{"ProfessorID":1,"CategoryID":1,"SubjectID":9}',             '2026-03-01 08:00:00', '192.168.1.100'),
(2, 5,  1,    'Approved consultation request',         '{"Status":"Pending"}',                '{"Status":"Approved"}',                                      '2026-03-01 08:05:00', '192.168.1.50'),
(3, 2,  2,    'Approved consultation request as admin','{"Status":"Pending","AdminID":null}', '{"Status":"Approved","AdminID":2}',                          '2026-02-28 14:00:00', '192.168.1.20'),
(4, 7,  3,    'Completed consultation and submitted minutes','{"Status":"Approved"}',         '{"Status":"Completed"}',                                     '2026-03-04 10:30:00', '192.168.1.51'),
(5, 2,  6,    'Cancelled consultation request',        '{"Status":"Pending"}',                '{"Status":"Cancelled","CancellationReason":"Professor has department meeting"}', '2026-03-02 15:00:00', '192.168.1.20'),
(6, 2,  NULL, 'Created student account',               NULL,                                  '{"UserID":10,"Email":"2511456@tip.edu.ph","RoleID":1}',      '2025-06-15 09:00:00', '192.168.1.20');

-- -----------------------------------------------
-- FACULTY_STATUS_OVERRIDE
-- -----------------------------------------------
INSERT INTO FACULTY_STATUS_OVERRIDE
(OverrideID, ProfessorID, StatusType, StartDateTime, EndDateTime, Remarks, ApprovalStatus, ReviewedBy, ReviewedAt, CreatedBy, CreatedAt)
VALUES
(1, 3, 'Unavailable', '2026-04-14 13:00:00', '2026-04-14 16:00:00', 'Attending accreditation meeting', 'Pending', NULL, NULL, 2, '2026-04-13 09:00:00');
