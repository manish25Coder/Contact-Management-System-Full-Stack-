import Contact from '../models/contactModel.js';

// Create new contact
export const createContact = async (req, res) => {
  try {
    const { name, phone, email, address } = req.body;
    const userId = req.user.id;

    // Validation
    if (!name || !phone || !email) {
      return res.status(400).json({
        success: false,
        message: 'Name, phone, and email are required.'
      });
    }


    const nameRegex = /^[A-Za-z ]+$/;
    if (!nameRegex.test(name)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid name. Only letters and spaces are allowed (min 2 characters).'
      });
    }

    // Email validation
    const emailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email format.'
      });
    }
    // Phone validation (10-digit Indian mobile number)
    const phoneRegex = /^[6-9]\d{9}$/;

    if (!phoneRegex.test(phone)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid phone number. Must be a valid 10-digit number.'
      });
    }


    const contactId = await Contact.create({
      user_id: userId,
      name,
      phone,
      email,
      address
    });

    return res.status(201).json({
      success: true,
      message: 'Contact created successfully.',
      contactId
    });
  } catch (error) {
    console.error('Create contact error:', error);

    if (error.message === 'Contact with this email already exists') {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Server error while creating contact.'
    });
  }
};


export const getContacts = async (req, res) => {
  try {
    const role = req.user.role;
    const userId = role === 'ADMIN' ? null : req.user.id;

    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);
    const search = req.query.search?.trim() || '';
    const sortBy = ['name', 'created_at'].includes(req.query.sortBy)
      ? req.query.sortBy
      : 'created_at';
    const sortOrder = req.query.sortOrder === 'asc' ? 'ASC' : 'DESC';

    const offset = (page - 1) * limit;

    const result = await Contact.getPaginatedContacts({
      userId,
      search,
      limit,
      offset,
      sortBy,
      sortOrder
    });

    return res.status(200).json({
      success: true,
      contacts: result.contacts,
      total: result.total,
      pagination: {
        page,
        limit,
        total: result.total,
        totalPages: Math.ceil(result.total / limit)
      }
    });
  } catch (error) {
    console.error('Get contacts error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch contacts'
    });
  }
};

// Get all contacts (admin only)
export const getAllContacts = async (req, res) => {
  try {
    const contacts = await Contact.getAll();

    return res.status(200).json({
      success: true,
      count: contacts.length,
      contacts
    });
  } catch (error) {
    console.error('Get all contacts error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching contacts.'
    });
  }
};

// Get single contact
export const getContactById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.role === 'ADMIN' ? null : req.user.id;

    const contact = await Contact.getById(id, userId);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found.'
      });
    }

    return res.status(200).json({
      success: true,
      contact
    });
  } catch (error) {
    console.error('Get contact error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching contact.'
    });
  }
};

// Update contact
export const updateContact = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, email, address } = req.body;
    const userId = req.user.id;

    // Validation
    if (!name || !phone || !email) {
      return res.status(400).json({
        success: false,
        message: 'Name, phone, and email are required.'
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email format.'
      });
    }

    const affectedRows = await Contact.update(id, userId, {
      name,
      phone,
      email,
      address
    });

    if (affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found or unauthorized.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Contact updated successfully.'
    });
  } catch (error) {
    console.error('Update contact error:', error);

    if (
      error.message.includes('already exists') ||
      error.message.includes('not found')
    ) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Server error while updating contact.'
    });
  }
};

// Delete contact
export const deleteContact = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.role === 'ADMIN' ? null : req.user.id;

    const affectedRows = await Contact.delete(id, userId);

    if (affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found or unauthorized.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Contact deleted successfully.'
    });
  } catch (error) {
    console.error('Delete contact error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while deleting contact.'
    });
  }
};
