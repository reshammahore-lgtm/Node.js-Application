const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  getUser,
  updateUser,
  deleteUser
} = require('../controllers/userController');

// Route: /api/users/register
router.post('/register', registerUser);

// Route: /api/users/login
router.post('/login', loginUser);

// Routes: /api/users/:id
router.route('/:id')
  .get(getUser)
  .put(updateUser)
  .delete(deleteUser);

module.exports = router;
