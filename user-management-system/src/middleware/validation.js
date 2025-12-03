const { validationResult } = require('express-validator');
const userValidation = require('../validations/userValidation');

const validate = (validationType) => {
  const validationRules = userValidation[validationType];
  
  if (!validationRules) {
    return (req, res, next) => next();
  }
  
  return [
    ...validationRules,
    (req, res, next) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array()
        });
      }
      next();
    }
  ];
};

module.exports = validate;