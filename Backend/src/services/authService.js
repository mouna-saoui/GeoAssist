const jwt = require("jsonwebtoken");
const userRepository = require("../repositories/userRepository");

// Génère un JWT pour l'utilisateur
const generateToken = (userId, role) =>
  jwt.sign({ id: userId, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

// Vérifie email + mot de passe et retourne le token
const login = async (email, password) => {
  const user = await userRepository.findByEmail(email);

  if (!user) {
    const err = new Error("Email ou mot de passe incorrect");
    err.status = 401;
    throw err;
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    const err = new Error("Email ou mot de passe incorrect");
    err.status = 401;
    throw err;
  }

  const token = generateToken(user._id, user.role);

  return {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

// Retourne le profil de l'utilisateur connecté
const getMe = (userId) => userRepository.findById(userId);

module.exports = { login, getMe };
