import pool from '../config/database.js';

// GET /api/departments
export const getDepartments = async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM DEPARTMENT ORDER BY DepartmentName');
  res.json({ success: true, data: rows });
};

// GET /api/courses?departmentId=
export const getCourses = async (req, res) => {
  const { departmentId } = req.query;
  const [rows] = await pool.query(
    `SELECT c.*, d.DepartmentName FROM COURSE c JOIN DEPARTMENT d ON d.DepartmentID = c.DepartmentID
     ${departmentId ? 'WHERE c.DepartmentID = ?' : ''} ORDER BY c.CourseName`,
    departmentId ? [departmentId] : []
  );
  res.json({ success: true, data: rows });
};

// GET /api/curricula?courseId=
export const getCurricula = async (req, res) => {
  const { courseId } = req.query;
  const [rows] = await pool.query(
    `SELECT cu.*, c.CourseName, c.CourseCode FROM CURRICULUM cu JOIN COURSE c ON c.CourseID = cu.CourseID
     ${courseId ? 'WHERE cu.CourseID = ?' : ''} ORDER BY cu.CurriculumYear DESC`,
    courseId ? [courseId] : []
  );
  res.json({ success: true, data: rows });
};

// GET /api/subjects?curriculumId=&yearLevel=&semester=
export const getSubjects = async (req, res) => {
  const { curriculumId, yearLevel, semester } = req.query;
  const conditions = [];
  const params = [];
  if (curriculumId) { conditions.push('CurriculumID = ?'); params.push(curriculumId); }
  if (yearLevel)    { conditions.push('YearLevel = ?');    params.push(yearLevel); }
  if (semester)     { conditions.push('Semester = ?');     params.push(semester); }
  const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
  const [rows] = await pool.query(
    `SELECT * FROM CURRICULUM_SUBJECT ${where} ORDER BY YearLevel, Semester, SubjectCode`,
    params
  );
  res.json({ success: true, data: rows });
};

// GET /api/categories
export const getCategories = async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM CONSULTATION_CATEGORY ORDER BY CategoryName');
  res.json({ success: true, data: rows });
};

// GET /api/professors?departmentId=
export const getProfessors = async (req, res) => {
  const { departmentId } = req.query;
  const [rows] = await pool.query(
    `SELECT p.*, d.DepartmentName, pu.Email, pu.IsActive,
            GROUP_CONCAT(c.CourseCode SEPARATOR ', ') AS Courses
     FROM PROFESSOR p
     JOIN USER_ACCOUNT pu ON pu.UserID = p.UserID
     JOIN DEPARTMENT   d  ON d.DepartmentID = p.DepartmentID
     LEFT JOIN PROFESSOR_COURSE pc ON pc.ProfessorID = p.ProfessorID
     LEFT JOIN COURSE c ON c.CourseID = pc.CourseID
     ${departmentId ? 'WHERE p.DepartmentID = ?' : ''}
     GROUP BY p.ProfessorID
     ORDER BY p.ProfessorName`,
    departmentId ? [departmentId] : []
  );
  res.json({ success: true, data: rows });
};

// GET /api/students
export const getStudents = async (req, res) => {
  const [rows] = await pool.query(
    `SELECT s.*, su.Email, su.IsActive,
            cu.CurriculumYear, c.CourseName, c.CourseCode, d.DepartmentName
     FROM STUDENT s
     JOIN USER_ACCOUNT su ON su.UserID = s.UserID
     JOIN CURRICULUM   cu ON cu.CurriculumID = s.CurriculumID
     JOIN COURSE        c  ON c.CourseID = cu.CourseID
     JOIN DEPARTMENT    d  ON d.DepartmentID = c.DepartmentID
     ORDER BY s.StudentName`
  );
  res.json({ success: true, data: rows });
};
