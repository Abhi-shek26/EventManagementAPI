const User = require('../models/user');

exports.createUser = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    if (!name || !email) {
      return res.status(400).json({ message: 'Name and email are required.' });
    }
    const user = await User.create({ name, email });
    res.status(201).json({ message: 'User created successfully', user });
  } catch (error) {
    // Handle potential unique email constraint error
    if (error.code === '23505') { // PostgreSQL unique violation error code
      return res.status(409).json({ message: 'Email already exists.' });
    }
    next(error);
  }
};
