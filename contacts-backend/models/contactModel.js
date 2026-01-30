import db from '../config/database.js';

class Contact {
  static validateContact({ name, phone, email, address }) {

    const nameRegex = /^[A-Za-z ]{2,50}$/;
    if (!nameRegex.test(name)) {
      throw new Error('Invalid name. Only letters and spaces are allowed.');
    }

    // Phone: Indian number
    const phoneRegex = /^[6-9]\d{9}$/;
    if (!phoneRegex.test(phone)) {
      throw new Error('Invalid phone number. Must be a 10-digit Indian number.');
    }

    // Email: Gmail only
    const emailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
    if (!emailRegex.test(email)) {
      throw new Error('Invalid email. Only Gmail addresses are allowed.');
    }

    // SQL keyword blocking (security)
    const sqlRegex = /\b(select|insert|update|delete|drop|truncate|from|where|\*)\b/i;

    if (sqlRegex.test(name)) {
      throw new Error('Invalid content detected in name.');
    }

    if (address && sqlRegex.test(address)) {
      throw new Error('Invalid content detected in address.');
    }
  }

  // CREATE
  static async create(contactData) {
    let { user_id, name, phone, email, address } = contactData;


    name = name.trim();
    email = email.trim().toLowerCase();
    address = address?.trim();


    this.validateContact({ name, phone, email, address });

    const [existing] = await db.query(
      'SELECT id FROM contacts WHERE email = ? AND user_id = ?',
      [email, user_id]
    );

    if (existing.length > 0) {
      throw new Error('Contact with this email already exists');
    }

    const [result] = await db.query(
      'INSERT INTO contacts (user_id, name, phone, email, address) VALUES (?, ?, ?, ?, ?)',
      [user_id, name, phone, email, address]
    );

    return result.insertId;
  }

  // UPDATE
  static async update(id, userId, contactData) {
    let { name, phone, email, address } = contactData;

    name = name.trim();
    email = email.trim().toLowerCase();
    address = address?.trim();

    this.validateContact({ name, phone, email, address });

    const contact = await this.getById(id, userId);
    if (!contact) {
      throw new Error('Contact not found or unauthorized');
    }

    const [existing] = await db.query(
      'SELECT id FROM contacts WHERE email = ? AND user_id = ? AND id != ?',
      [email, userId, id]
    );

    if (existing.length > 0) {
      throw new Error('Contact with this email already exists');
    }

    const [result] = await db.query(
      'UPDATE contacts SET name = ?, phone = ?, email = ?, address = ? WHERE id = ? AND user_id = ?',
      [name, phone, email, address, id, userId]
    );

    return result.affectedRows;
  }

  // READ
  static async getAllByUserId(userId) {
    const [rows] = await db.query(
      'SELECT * FROM contacts WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );
    return rows;
  }

  static async getAll() {
    const [rows] = await db.query(
      `SELECT c.*, u.name AS user_name, u.email AS user_email
       FROM contacts c
       JOIN users u ON c.user_id = u.id
       ORDER BY c.created_at DESC`
    );
    return rows;
  }

  static async getById(id, userId = null) {
    let query = 'SELECT * FROM contacts WHERE id = ?';
    const params = [id];

    if (userId) {
      query += ' AND user_id = ?';
      params.push(userId);
    }

    const [rows] = await db.query(query, params);
    return rows[0];
  }

  static async delete(id, userId = null) {
    let query = 'DELETE FROM contacts WHERE id = ?';
    const params = [id];

    if (userId) {
      query += ' AND user_id = ?';
      params.push(userId);
    }

    const [result] = await db.query(query, params);
    return result.affectedRows;
  }

  static async search(userId, searchTerm) {
    const [rows] = await db.query(
      `SELECT * FROM contacts
       WHERE user_id = ?
       AND (name LIKE ? OR email LIKE ? OR phone LIKE ?)
       ORDER BY created_at DESC`,
      [userId, `%${searchTerm}%`, `%${searchTerm}%`, `%${searchTerm}%`]
    );
    return rows;
  }

  static async getPaginatedContacts({
    userId,
    search,
    limit,
    offset,
    sortBy,
    sortOrder
  }) {
    const searchValue = `%${search}%`;
    const params = [];
    let whereClause = '';

    if (userId) {
      whereClause = `
        WHERE c.user_id = ?
        AND (c.name LIKE ? OR c.email LIKE ? OR c.phone LIKE ?)
      `;
      params.push(userId, searchValue, searchValue, searchValue);
    } else {
      whereClause = `
        WHERE (c.name LIKE ? OR c.email LIKE ? OR c.phone LIKE ? OR u.name LIKE ? OR u.email LIKE ?)
      `;
      // For global search (Admin), also search in user name/email
      params.push(searchValue, searchValue, searchValue, searchValue, searchValue);
    }

    // DATA QUERY
    const [contacts] = await db.query(
      `
      SELECT c.*, u.name AS user_name, u.email AS user_email
      FROM contacts c
      LEFT JOIN users u ON c.user_id = u.id
      ${whereClause}
      ORDER BY ${sortBy === 'name' ? 'c.name' : 'c.created_at'} ${sortOrder}
      LIMIT ? OFFSET ?
      `,
      [...params, limit, offset]
    );

    //COUNT QUERY (for pagination)
    const [[count]] = await db.query(
      `
      SELECT COUNT(*) AS total
      FROM contacts c
      LEFT JOIN users u ON c.user_id = u.id
      ${whereClause}
      `,
      params
    );

    return {
      contacts,
      total: count.total
    };
  }

}

export default Contact;
