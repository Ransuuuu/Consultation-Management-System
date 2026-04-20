import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/database.js';
import { getIP } from '../middleware/auth.js';

const signToken = (user) =>
  jwt.sign(
    {
      UserID:    user.UserID,
      Email:     user.Email,
      RoleName:  user.RoleName,
      AccessLevel: user.AccessLevel,
      DisplayName: user.DisplayName,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

// POST /api/auth/login
export const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }

  try {
    // Get user with role info
    const [rows] = await pool.query(
      `SELECT ua.UserID, ua.Email, ua.PasswordHash, ua.IsActive, ua.RoleID,
              r.RoleName, r.AccessLevel,
              COALESCE(s.StudentName, p.ProfessorName, ua.Email) AS DisplayName
       FROM USER_ACCOUNT ua
       JOIN ROLE r ON ua.RoleID = r.RoleID
       LEFT JOIN STUDENT   s ON s.UserID = ua.UserID
       LEFT JOIN PROFESSOR p ON p.UserID = ua.UserID
       WHERE ua.Email = ?`,
      [email]
    );

    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const user = rows[0];

    if (!user.IsActive) {
      return res.status(403).json({ success: false, message: 'Account is deactivated. Contact your administrator.' });
    }

    const passwordMatch = await bcrypt.compare(password, user.PasswordHash);
    if (!passwordMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // Update LastLoginAt
    await pool.query('UPDATE USER_ACCOUNT SET LastLoginAt = NOW() WHERE UserID = ?', [user.UserID]);

    // Write audit log
    await pool.query(
      `INSERT INTO AUDIT_LOG (UserID, Action, NewValue, IPAddress)
       VALUES (?, 'User logged in', ?, ?)`,
      [user.UserID, JSON.stringify({ email }), getIP(req)]
    );

    const token = signToken(user);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        UserID:      user.UserID,
        Email:       user.Email,
        RoleName:    user.RoleName,
        AccessLevel: user.AccessLevel,
        DisplayName: user.DisplayName,
        IsActive:    user.IsActive,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// POST /api/auth/signup  (Students only)
export const signup = async (req, res) => {
  const { studentName, email, password, curriculumId, yearLevel, semester } = req.body;

  if (!studentName || !email || !password) {
    return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
  }

  if (password.length < 8) {
    return res.status(400).json({ success: false, message: 'Password must be at least 8 characters' });
  }

  try {
    // Check if email already exists
    const [existing] = await pool.query(
      'SELECT UserID FROM USER_ACCOUNT WHERE Email = ?', [email]
    );
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'Email already in use' });
    }

    // Get Student RoleID
    const [roles] = await pool.query("SELECT RoleID FROM ROLE WHERE RoleName = 'Student'");
    const studentRoleID = roles[0].RoleID;

    // Get default curriculum if not provided
    let currId = curriculumId;
    if (!currId) {
      const [currs] = await pool.query('SELECT CurriculumID FROM CURRICULUM LIMIT 1');
      currId = currs[0]?.CurriculumID || 1;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const conn = await pool.getConnection();
    await conn.beginTransaction();
    try {
      // Create USER_ACCOUNT
      const [userResult] = await conn.query(
        'INSERT INTO USER_ACCOUNT (RoleID, Email, PasswordHash) VALUES (?, ?, ?)',
        [studentRoleID, email, passwordHash]
      );
      const newUserID = userResult.insertId;

      // Create STUDENT record
      await conn.query(
        'INSERT INTO STUDENT (UserID, CurriculumID, StudentName, YearLevel, Semester) VALUES (?, ?, ?, ?, ?)',
        [newUserID, currId, studentName, yearLevel || 1, semester || 1]
      );

      // Audit log
      await conn.query(
        `INSERT INTO AUDIT_LOG (UserID, Action, NewValue, IPAddress)
         VALUES (?, 'Student account created via signup', ?, ?)`,
        [newUserID, JSON.stringify({ email, studentName }), getIP(req)]
      );

      await conn.commit();
      conn.release();

      res.status(201).json({ success: true, message: 'Account created successfully. You can now log in.' });
    } catch (err) {
      await conn.rollback();
      conn.release();
      throw err;
    }
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/auth/me
export const getMe = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT ua.UserID, ua.Email, ua.IsActive, ua.CreatedAt, ua.LastLoginAt,
              r.RoleName, r.AccessLevel,
              COALESCE(s.StudentName, p.ProfessorName, ua.Email) AS DisplayName,
              s.StudentID, s.YearLevel, s.Semester, s.CurriculumID,
              p.ProfessorID, p.Specialization, p.DepartmentID,
              si.AdminLevel, si.RoleType
       FROM USER_ACCOUNT ua
       JOIN ROLE r ON ua.RoleID = r.RoleID
       LEFT JOIN STUDENT       s  ON s.UserID  = ua.UserID
       LEFT JOIN PROFESSOR     p  ON p.UserID  = ua.UserID
       LEFT JOIN SECRETARY_INFO si ON si.UserID = ua.UserID
       WHERE ua.UserID = ?`,
      [req.user.UserID]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({ success: true, user: rows[0] });
  } catch (err) {
    console.error('GetMe error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// POST /api/auth/change-password
export const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ success: false, message: 'Both fields are required' });
  }
  if (newPassword.length < 8) {
    return res.status(400).json({ success: false, message: 'New password must be at least 8 characters' });
  }

  try {
    const [rows] = await pool.query(
      'SELECT PasswordHash FROM USER_ACCOUNT WHERE UserID = ?', [req.user.UserID]
    );
    const match = await bcrypt.compare(currentPassword, rows[0].PasswordHash);
    if (!match) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE USER_ACCOUNT SET PasswordHash = ? WHERE UserID = ?', [newHash, req.user.UserID]);

    await pool.query(
      `INSERT INTO AUDIT_LOG (UserID, Action, IPAddress) VALUES (?, 'Password changed', ?)`,
      [req.user.UserID, getIP(req)]
    );

    res.json({ success: true, message: 'Password changed successfully' });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// POST /api/auth/forgot-password  (public — no auth required)
export const forgotPassword = async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ success: false, message: 'Email is required' });
  }

  try {
    const [[user]] = await pool.query(
      'SELECT UserID, Email FROM USER_ACCOUNT WHERE Email = ? AND IsActive = TRUE',
      [email.toLowerCase().trim()]
    );

    // Don't reveal whether the email exists — always return success message
    if (!user) {
      return res.json({
        success: true,
        message: 'If that email is registered, a temporary password has been generated.',
        tempPassword: null,
      });
    }

    // Generate a readable temporary password  e.g. TmpAb3Xy!
    const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    let tempPassword = 'Tmp';
    for (let i = 0; i < 6; i++) {
      tempPassword += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    tempPassword += '!';

    const hashed = await bcrypt.hash(tempPassword, 10);
    await pool.query(
      'UPDATE USER_ACCOUNT SET PasswordHash = ? WHERE UserID = ?',
      [hashed, user.UserID]
    );

    // Audit log
    await pool.query(
      `INSERT INTO AUDIT_LOG (UserID, Action, NewValue, IPAddress)
       VALUES (?, 'Password reset via forgot-password', ?, ?)`,
      [user.UserID, JSON.stringify({ email: user.Email }), req.ip || 'unknown']
    );

    return res.json({
      success: true,
      message: 'Temporary password generated. Please log in and change it immediately.',
      tempPassword,
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
