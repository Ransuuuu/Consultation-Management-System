# Computer Engineering Consultation Management System
## Database Documentation

### System Overview
This is a comprehensive consultation management system designed for Computer Engineering departments. It replaces manual consultation processes with an automated, database-driven system that supports multiple user roles and complex workflows.

---

## Database Structure (3NF Normalized)

### Entity Relationship Diagram (ERD) Implementation

#### 1️⃣ SuperAdmin Entity
**Purpose**: Highest level administrative access
- **Primary Key**: `superadmin_id`
- **Attributes**:
  - `full_name`: Full name of super administrator
  - `email`: Unique institutional email
  - `password_hash`: Encrypted password
  - `account_status`: Active/Inactive/Suspended
  - `last_login`: Timestamp of last login
  - `created_at`: Account creation timestamp
- **Relationships**: Creates and manages Admin accounts (1:∞)

#### 2️⃣ Admin Entity
**Purpose**: Department-level administrators
- **Primary Key**: `admin_id`
- **Foreign Keys**:
  - `created_by` → SuperAdmin.superadmin_id
- **Attributes**:
  - `full_name`: Full name
  - `email`: Unique institutional email
  - `password_hash`: Encrypted password
  - `role_type`: Department Head, Academic Coordinator, etc.
  - `account_status`: Active/Inactive/Suspended
  - `created_at`: Account creation timestamp
- **Relationships**:
  - Approves Faculty Status Overrides (1:∞)
  - Manages Consultation Reasons (1:∞)

#### 3️⃣ Faculty Entity
**Purpose**: Teaching staff who provide consultations
- **Primary Key**: `faculty_id`
- **Attributes**:
  - `employee_number`: Unique employee identifier (UNIQUE)
  - `full_name`: Full name
  - `institutional_email`: Unique institutional email
  - `password_hash`: Encrypted password
  - `department`: Academic department
  - `default_status`: Always 'Available' (system default)
  - `account_status`: Active/Inactive/Suspended
  - `created_at`: Account creation timestamp
- **Relationships**:
  - Handles Consultations (1:∞)
  - Has Status Overrides (1:∞)

#### 4️⃣ Student Entity
**Purpose**: Students who request consultations
- **Primary Key**: `student_id`
- **Attributes**:
  - `student_number`: Unique student identifier (UNIQUE)
  - `full_name`: Full name
  - `institutional_email`: Unique institutional email
  - `password_hash`: Encrypted password
  - `default_password_flag`: Indicates if using default password
  - `program`: Degree program (e.g., BS Computer Engineering)
  - `year_level`: 1-5
  - `enrollment_status`: Enrolled/LOA/Graduated/Dropped
  - `account_status`: Active/Inactive/Suspended
  - `created_at`: Account creation timestamp
- **Relationships**: Requests Consultations (1:∞)

#### 5️⃣ Faculty Status Override Entity
**Purpose**: Handles temporary faculty unavailability
- **Primary Key**: `override_id`
- **Foreign Keys**:
  - `faculty_id` → Faculty.faculty_id
  - `substitute_faculty_id` → Faculty.faculty_id (nullable)
  - `approved_by_admin` → Admin.admin_id
- **Attributes**:
  - `status_type`: Absent/Late/Meeting/OnLeave/Emergency/Substitution
  - `start_datetime`: Start of override period
  - `end_datetime`: End of override period
  - `admin_approval_status`: Pending/Approved/Rejected
  - `remarks`: Reason for override
  - `created_at`: Request creation timestamp
- **Business Rule**: All overrides require admin approval

#### 6️⃣ Reason Category Entity
**Purpose**: Categorizes consultation reasons
- **Primary Key**: `reason_category_id`
- **Attributes**:
  - `category_name`: Academic or NonAcademic (ONLY TWO TYPES)
- **Relationships**: Contains Reasons (1:∞)

#### 7️⃣ Reason Entity
**Purpose**: Specific reasons for consultation
- **Primary Key**: `reason_id`
- **Foreign Keys**:
  - `reason_category_id` → ReasonCategory.reason_category_id
- **Attributes**:
  - `reason_title`: Title of reason (e.g., "Thesis Guidance")
  - `severity_level`: Low/Moderate/High
  - `is_active`: Boolean flag for active/inactive reasons
- **Examples**:
  - Academic: Thesis Guidance, Subject Clarification, Grade Inquiry
  - Non-Academic: Career Guidance, Personal Concern, Recommendation Letter

#### 8️⃣ Consultation Mode Entity
**Purpose**: Defines how consultation will be conducted
- **Primary Key**: `mode_id`
- **Attributes**:
  - `mode_name`: FaceToFace/Online/OtherRequest
  - `is_active`: Boolean flag
- **Business Rule**: If "OtherRequest", requires description field

#### 9️⃣ Consultation Entity (CORE TABLE)
**Purpose**: Central table managing all consultations
- **Primary Key**: `consultation_id`
- **Foreign Keys**:
  - `student_id` → Student.student_id
  - `faculty_id` → Faculty.faculty_id
  - `reason_id` → Reason.reason_id
  - `mode_id` → ConsultationMode.mode_id
- **Attributes**:
  - `other_mode_description`: Description if mode is "OtherRequest"
  - `requested_datetime_start`: Student's requested start time
  - `requested_datetime_end`: Student's requested end time
  - `consultation_type`: Academic/NonAcademic
  - `system_conflict_flag`: Auto-detected scheduling conflicts
  - `status`: PendingFaculty/FacultyAccepted/FacultyDeclined/WaitingAdminApproval/Approved/RescheduleProposed/Completed/Cancelled
  - `faculty_response_note`: Faculty's note/response
  - `proposed_new_datetime`: If faculty proposes reschedule
  - `final_datetime_start`: Confirmed start time
  - `final_datetime_end`: Confirmed end time
  - `completion_notes`: Notes after consultation completed
  - `created_at`: Request creation timestamp
  - `updated_at`: Last update timestamp

**Status Workflow**:
1. Student creates → PendingFaculty
2. Faculty accepts → FacultyAccepted
3. Faculty proposes reschedule → RescheduleProposed
4. Faculty declines → FacultyDeclined
5. Admin approval needed → WaitingAdminApproval
6. Finally approved → Approved
7. After meeting → Completed
8. If cancelled → Cancelled

#### 🔔 Notification Log Entity
**Purpose**: Tracks all system notifications
- **Primary Key**: `notification_id`
- **Foreign Keys**:
  - `consultation_id` → Consultation.consultation_id
- **Attributes**:
  - `recipient_role`: SuperAdmin/Admin/Faculty/Student
  - `recipient_id`: ID of recipient
  - `notification_type`: Email/SMS/InApp
  - `delivery_status`: Sent/Delivered/Failed/Pending
  - `sent_at`: Timestamp

#### 📊 Consultation Analytics Entity
**Purpose**: Auto-generated analytics for student engagement
- **Primary Key**: `analytics_id`
- **Foreign Keys**:
  - `consultation_id` → Consultation.consultation_id
- **Attributes**:
  - `student_total_consultations`: Total count for student
  - `academic_count`: Academic consultations count
  - `nonacademic_count`: Non-academic consultations count
  - `repeat_reason_flag`: Same reason consulted multiple times
  - `semester_frequency`: Consultations per semester
  - `risk_level`: Low/Medium/High/Critical
  - `system_generated_recommendation`: AI/Rule-based recommendation
  - `generated_at`: Analytics generation timestamp

---

## Normalization Compliance

### First Normal Form (1NF) ✅
- All attributes contain atomic values
- No repeating groups
- Each column contains single value only

### Second Normal Form (2NF) ✅
- All 1NF requirements met
- All non-key attributes fully dependent on primary key
- No partial dependencies
- Student info separated from Consultation
- Faculty info separated from Consultation

### Third Normal Form (3NF) ✅
- All 2NF requirements met
- No transitive dependencies
- ReasonCategory separated from Reason
- ConsultationMode separated from Consultation
- Admin approval separated from Faculty

---

## Key Features Implemented

### 1. Multi-Role Access Control
- **SuperAdmin**: System-wide management
- **Admin**: Faculty overrides and reason management
- **Faculty**: Consultation handling and status overrides
- **Student**: Consultation requests and tracking

### 2. Faculty Availability System
- Default status: Always Available
- Override system for temporary unavailability
- Admin approval required for all overrides
- Substitution support

### 3. Consultation Workflow
- Student-initiated requests
- Faculty response (Accept/Decline/Reschedule)
- Conflict detection
- Status tracking
- Completion notes

### 4. Analytics & Reporting
- Student engagement tracking
- Risk level assessment
- Frequency analysis
- System-generated recommendations

### 5. Notification System
- Multi-channel support (Email/SMS/InApp)
- Delivery tracking
- Role-based notifications

---

## Data Integrity Rules

1. **Unique Constraints**:
   - SuperAdmin.email
   - Admin.email
   - Faculty.employee_number
   - Faculty.institutional_email
   - Student.student_number
   - Student.institutional_email

2. **Foreign Key Constraints**:
   - All foreign keys enforce referential integrity
   - Cascade rules defined for deletions

3. **Check Constraints**:
   - year_level: 1-5
   - severity_level: Low/Moderate/High
   - status_type: Defined enum values
   - consultation_type: Academic/NonAcademic only

4. **Business Rules**:
   - Faculty default_status always 'Available'
   - Only 2 reason categories: Academic & NonAcademic
   - All overrides require admin approval
   - Consultations track complete audit trail

---

## Mock Data Summary

### Current System Data:
- **1 SuperAdmin**: Dr. Maria Santos
- **2 Admins**: John Dela Cruz, Anna Reyes
- **3 Faculty**: Dr. Robert Garcia, Prof. Lisa Mendoza, Dr. Carlos Ramos
- **3 Students**: Mark Johnson, Sarah Lopez, David Torres
- **8 Reasons**: 5 Academic, 3 Non-Academic
- **3 Consultation Modes**: Face-to-Face, Online, Other
- **4 Sample Consultations**: Various statuses
- **3 Faculty Overrides**: Including pending approval

---

## Future Enhancements (Database Support Ready)

1. **Email Integration**: Notification system prepared
2. **SMS Alerts**: Delivery tracking in place
3. **Calendar Sync**: Datetime fields compatible
4. **Reporting Dashboard**: Analytics tables ready
5. **Audit Trail**: Timestamp tracking on all entities
6. **Mobile App API**: RESTful structure ready

---

## Technical Notes

- All passwords stored as hashed values
- Timestamps in ISO 8601 format
- Prepared for PostgreSQL/MySQL implementation
- Supports concurrent access with proper locking
- Optimized indexes on foreign keys and unique fields

---

*This system was designed following database normalization best practices and is thesis/capstone ready.*
