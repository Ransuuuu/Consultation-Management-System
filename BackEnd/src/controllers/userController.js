import bcrypt from 'bcryptjs';
import pool from '../config/database.js';
import { getIP } from '../middleware/auth.js';

// GET /api/users  - list all users with role details
export const getUsers = async (req, res) => {
  try {
    const { role, isActive } = req.query;
    const conditions = [];
    const params = [];

    if (role)     { conditions.push('r.RoleName = ?');  params.push(role); }
    if (isActive !== undefined) {
      conditions.push('ua.IsActive = ?');
      params.push(isActive === 'true' ? 1 : 0);
    }

    const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

    const [rows] = await pool.query(
      `SELECT ua.UserID, ua.Email, ua.IsActive, ua.CreatedAt, ua.LastLoginAt,
              r.RoleName, r.AccessLevel,
              COALESCE(s.StudentName, p.ProfessorName, ua.Email) AS DisplayName,
              s.StudentID, s.YearLevel, s.Semester,
              p.ProfessorID, p.Specialization,
              d.DepartmentName,
              si.AdminLevel, si.RoleType
       FROM USER_ACCOUNT ua
       JOIN ROLE r ON ua.RoleID = r.RoleID
       LEFT JOIN STUDENT        s  ON s.UserID       = ua.UserID
       LEFT JOIN PROFESSOR      p  ON p.UserID       = ua.UserID
       LEFT JOIN DEPARTMENT     d  ON d.DepartmentID = p.DepartmentID
       LEFT JOIN SECRETARY_INFO si ON si.UserID      = ua.UserID
       ${where}
       ORDER BY ua.CreatedAt DESC`,
      params
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/users/:id
export const getUser = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT ua.UserID, ua.Email, ua.IsActive, ua.CreatedAt, ua.LastLoginAt,
              r.RoleName, r.AccessLevel,
              COALESCE(s.StudentName, p.ProfessorName, ua.Email) AS DisplayName,
              s.StudentID, s.YearLevel, s.Semester, s.CurriculumID,
              p.ProfessorID, p.Specialization, p.DepartmentID,
              d.DepartmentName, si.AdminLevel, si.RoleType
       FROM USER_ACCOUNT ua
       JOIN ROLE r ON ua.RoleID = r.RoleID
       LEFT JOIN STUDENT        s  ON s.UserID       = ua.UserID
       LEFT JOIN PROFESSOR      p  ON p.UserID       = ua.UserID
       LEFT JOIN DEPARTMENT     d  ON d.DepartmentID = p.DepartmentID
       LEFT JOIN SECRETARY_INFO si ON si.UserID      = ua.UserID
       WHERE ua.UserID = ?`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// POST /api/users  - SuperAdmin/Secretary creates faculty/admin accounts
export const createUser = async (req, res) => {
  const { email, password, roleName, displayName, departmentId, specialization, adminLevel, roleType, curriculumId, yearLevel, semester } = req.body;

  if (!email || !password || !roleName || !displayName) {
    return res.status(400).json({ success: false, message: 'Email, password, role, and display name are required' });
  }

  // Secretary can only create Student/Professor accounts
  if (req.user.RoleName === 'Secretary' && ['SuperAdmin', 'Secretary'].includes(roleName)) {
    return res.status(403).json({ success: false, message: 'Insufficient permissions to create this role' });
  }

  try {
    const [[existing]] = await pool.query(
      'SELECT UserID FROM USER_ACCOUNT WHERE Email = ?', [email]
    );
    if (existing) return res.status(409).json({ success: false, message: 'Email already in use' });

    const [[role]] = await pool.query('SELECT RoleID FROM ROLE WHERE RoleName = ?', [roleName]);
    if (!role) return res.status(400).json({ success: false, message: 'Invalid role' });

    const passwordHash = await bcrypt.hash(password, 10);

    const conn = await pool.getConnection();
    await conn.beginTransaction();
    try {
      const [result] = await conn.query(
        'INSERT INTO USER_ACCOUNT (RoleID, Email, PasswordHash) VALUES (?, ?, ?)',
        [role.RoleID, email, passwordHash]
      );
      const newUserID = result.insertId;

      if (roleName === 'Student') {
        const currId = curriculumId || 2;
        await conn.query(
          'INSERT INTO STUDENT (UserID, CurriculumID, StudentName, YearLevel, Semester) VALUES (?, ?, ?, ?, ?)',
          [newUserID, currId, displayName, yearLevel || 1, semester || 1]
        );
      } else if (roleName === 'Professor') {
        const deptId = departmentId || 1;
        await conn.query(
          'INSERT INTO PROFESSOR (UserID, DepartmentID, ProfessorName, Specialization) VALUES (?, ?, ?, ?)',
          [newUserID, deptId, displayName, specialization || null]
        );
      } else if (roleName === 'Secretary') {
        // Secretary also gets a Professor record for schedule management
        const deptId = departmentId || 1;
        await conn.query(
          'INSERT INTO PROFESSOR (UserID, DepartmentID, ProfessorName, Specialization) VALUES (?, ?, ?, ?)',
          [newUserID, deptId, displayName, roleType || 'Secretary']
        );
        await conn.query(
          'INSERT INTO SECRETARY_INFO (UserID, AdminLevel, RoleType) VALUES (?, ?, ?)',
          [newUserID, adminLevel || 'Level 1', roleType || 'Secretary']
        );
      }

      await conn.query(
        `INSERT INTO AUDIT_LOG (UserID, Action, NewValue, IPAddress) VALUES (?, ?, ?, ?)`,
        [req.user.UserID, `Created ${roleName} account`,
         JSON.stringify({ email, roleName, displayName }), getIP(req)]
      );

      await conn.commit();
      conn.release();
      res.status(201).json({ success: true, message: 'User account created', userId: newUserID });
    } catch (err) {
      await conn.rollback();
      conn.release();
      throw err;
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// PATCH /api/users/:id  - update user info
export const updateUser = async (req, res) => {
  const { isActive, displayName, specialization, departmentId, adminLevel, roleType, yearLevel, semester } = req.body;

  try {
    const [[user]] = await pool.query(
      `SELECT ua.UserID, r.RoleName FROM USER_ACCOUNT ua JOIN ROLE r ON ua.RoleID = r.RoleID WHERE ua.UserID = ?`,
      [req.params.id]
    );
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    if (isActive !== undefined) {
      await pool.query('UPDATE USER_ACCOUNT SET IsActive = ? WHERE UserID = ?', [isActive ? 1 : 0, req.params.id]);
    }

    if (user.RoleName === 'Student' && (displayName || yearLevel || semester)) {
      const fields = [];
      const vals = [];
      if (displayName)  { fields.push('StudentName = ?'); vals.push(displayName); }
      if (yearLevel)    { fields.push('YearLevel = ?');   vals.push(yearLevel); }
      if (semester)     { fields.push('Semester = ?');    vals.push(semester); }
      if (fields.length) {
        vals.push(req.params.id);
        await pool.query(`UPDATE STUDENT SET ${fields.join(', ')} WHERE UserID = ?`, vals);
      }
    }

    if (['Professor', 'Secretary'].includes(user.RoleName) && (displayName || specialization || departmentId)) {
      const fields = [];
      const vals = [];
      if (displayName)   { fields.push('ProfessorName = ?');  vals.push(displayName); }
      if (specialization){ fields.push('Specialization = ?'); vals.push(specialization); }
      if (departmentId)  { fields.push('DepartmentID = ?');   vals.push(departmentId); }
      if (fields.length) {
        vals.push(req.params.id);
        await pool.query(`UPDATE PROFESSOR SET ${fields.join(', ')} WHERE UserID = ?`, vals);
      }
    }

    if (user.RoleName === 'Secretary' && (adminLevel || roleType)) {
      await pool.query(
        `INSERT INTO SECRETARY_INFO (UserID, AdminLevel, RoleType) VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE AdminLevel = VALUES(AdminLevel), RoleType = VALUES(RoleType)`,
        [req.params.id, adminLevel || 'Level 1', roleType || 'Secretary']
      );
    }

    await pool.query(
      `INSERT INTO AUDIT_LOG (UserID, Action, NewValue, IPAddress) VALUES (?, ?, ?, ?)`,
      [req.user.UserID, `Updated user ${req.params.id}`,
       JSON.stringify(req.body), getIP(req)]
    );

    res.json({ success: true, message: 'User updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// PATCH /api/users/:id/reset-password  (Admin resets a user's password)
export const resetPassword = async (req, res) => {
  const { newPassword } = req.body;
  if (!newPassword || newPassword.length < 8) {
    return res.status(400).json({ success: false, message: 'Password must be at least 8 characters' });
  }

  try {
    const newHash = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE USER_ACCOUNT SET PasswordHash = ? WHERE UserID = ?', [newHash, req.params.id]);

    await pool.query(
      `INSERT INTO AUDIT_LOG (UserID, Action, NewValue, IPAddress) VALUES (?, ?, ?, ?)`,
      [req.user.UserID, `Reset password for user ${req.params.id}`, null, getIP(req)]
    );

    res.json({ success: true, message: 'Password reset successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// DELETE /api/users/:id  - remove user and related profile rows
export const deleteUser = async (req, res) => {
  try {
    const userId = parseInt(req.params.id, 10);
    if (!userId) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }

    const [[target]] = await pool.query(
      `SELECT ua.UserID, ua.Email, r.RoleName
       FROM USER_ACCOUNT ua
       JOIN ROLE r ON r.RoleID = ua.RoleID
       WHERE ua.UserID = ?`,
      [userId]
    );
    if (!target) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (target.RoleName === 'SuperAdmin') {
      return res.status(403).json({ success: false, message: 'SuperAdmin account cannot be deleted' });
    }

    const conn = await pool.getConnection();
    await conn.beginTransaction();
    try {
      // Remove optional profile tables first, then account.
      await conn.query('DELETE FROM SECRETARY_INFO WHERE UserID = ?', [userId]);
      await conn.query('DELETE FROM STUDENT WHERE UserID = ?', [userId]);
      await conn.query('DELETE FROM PROFESSOR WHERE UserID = ?', [userId]);
      await conn.query('DELETE FROM USER_ACCOUNT WHERE UserID = ?', [userId]);

      await conn.query(
        `INSERT INTO AUDIT_LOG (UserID, Action, OldValue, IPAddress)
         VALUES (?, ?, ?, ?)`,
        [
          req.user.UserID,
          `Deleted user ${userId}`,
          JSON.stringify({ userId, email: target.Email, role: target.RoleName }),
          getIP(req),
        ]
      );

      await conn.commit();
      conn.release();
      res.json({ success: true, message: 'User deleted successfully' });
    } catch (err) {
      await conn.rollback();
      conn.release();
      // Usually FK violations if user is referenced by existing records.
      return res.status(400).json({
        success: false,
        message: 'Unable to delete user because related records exist. Deactivate the account instead.',
      });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
