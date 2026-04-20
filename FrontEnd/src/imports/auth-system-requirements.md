Prompt

Build a secure role-based authentication system for the CpE Consultation System web application.

1. Single Login System

Create one login page for all users (SuperAdmin, Admin, Faculty, Student).

The login form must contain only:

Email

Password

Login button

Do NOT include a role selection dropdown such as Student, Faculty, or Admin.

The system must determine the user's role from the database after successful authentication.

2. Student Signup Only

The Sign Up page must only allow Students to register.

The form should contain:

Name

Student ID

Email

Password

Confirm Password

When a user signs up, the system must automatically assign:

role = "student"

Faculty, Admin, and SuperAdmin accounts must not be creatable from the signup page.

They can only be created through:

SuperAdmin dashboard

Admin management panel

Database seeding

3. Role-Based Dashboard Redirection

After a successful login, the system must automatically redirect the user to the correct dashboard based on their role.

Example logic:

if role = "superadmin"
redirect to /superadmin-dashboard

if role = "admin"
redirect to /admin-dashboard

if role = "faculty"
redirect to /faculty-dashboard

if role = "student"
redirect to /student-dashboard
4. Protect Each Dashboard

Each dashboard page must include role protection middleware.

If a user attempts to access another role’s dashboard manually through the URL, the system must block access and redirect them.

Example rule:

Student cannot access:
/admin-dashboard
/faculty-dashboard
/superadmin-dashboard

Unauthorized access should:

redirect to /unauthorized
OR

redirect to the user's correct dashboard.

5. Landing Page Dashboard Cards

The landing page shows 4 dashboard cards:

SuperAdmin

Admin

Faculty

Student

Behavior:

If the user is not logged in, clicking any card should redirect to Login.

If the user is logged in, the system should automatically redirect them to their correct dashboard.

Optional improvement:
Hide dashboard cards that do not match the logged-in user’s role.

Example:

Student → only sees Student Dashboard card
Faculty → only sees Faculty Dashboard card
Admin → only sees Admin Dashboard card
SuperAdmin → sees all dashboard cards

6. Database Structure

Example users table:

users
-----
id
name
student_id
email
password
role
created_at

Allowed roles:

student
faculty
admin
superadmin

Default role during signup:

student
7. UI Behavior

If the user is logged in:

Replace Login / Sign Up button with:

Go to Dashboard
Logout

Clicking Go to Dashboard should redirect to the user's correct dashboard.

Goal

Create a secure role-based authentication system where:

Students can only create student accounts

Roles are automatically detected on login

Users only access their own dashboards

Unauthorized access is blocked