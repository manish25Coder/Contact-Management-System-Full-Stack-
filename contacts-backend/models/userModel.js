import db from '../config/database.js';
import bcrypt from 'bcryptjs';

class User {

  // CENTRAL VALIDATION
  static validateUser({ name, email, password, role }) {

    // Name: letters & spaces only
    const nameRegex = /^[A-Za-z ]{2,50}$/;
    if (!nameRegex.test(name)) {
      throw new Error('Invalid name. Only letters and spaces are allowed.');
    }

    // Email: Gmail only
    const emailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
    if (!emailRegex.test(email)) {
      throw new Error('Invalid email. Only Gmail addresses are allowed.');
    }

    // Password strength
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

    if (!passwordRegex.test(password)) {
      throw new Error(
        'Password must be at least 8 characters and include uppercase, lowercase, number, and special character.'
      );
    }

    // Role validation
    if (role && !['USER', 'ADMIN'].includes(role)) {
      throw new Error('Invalid role.');
    }

    // SQL keyword blocking (extra security)
    const sqlRegex = /\b(select|insert|update|delete|drop|truncate|from|where|\*)\b/i;

    if (sqlRegex.test(name) || sqlRegex.test(email)) {
      throw new Error('Invalid input detected.');
    }
  }

  // CREATE USER
  static async create({ name, email, password, role = 'USER' }) {

    name = name.trim();
    email = email.trim().toLowerCase();

    // VALIDATION
    this.validateUser({ name, email, password, role });

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await db.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, role]
    );

    return result.insertId;
  }

  static async findByEmail(email) {
    const [rows] = await db.query(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    return rows[0];
  }

  static async findById(id) {
    const [rows] = await db.query(
      'SELECT id, name, email, role, created_at FROM users WHERE id = ?',
      [id]
    );
    return rows[0];
  }

  static async verifyPassword(plain, hashed) {
    return bcrypt.compare(plain, hashed);
  }
}

export default User;
