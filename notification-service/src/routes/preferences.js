const express = require('express');
const Joi = require('joi');
const Preference = require('../models/preference');

const router = express.Router();

// GET /api/preferences/:userId
router.get('/:userId', async (req, res) => {
  try {
    const pref = await Preference.getByUserId(req.params.userId);
    res.json(pref || { categories: {} });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/preferences/:userId
router.put('/:userId', async (req, res) => {
  const schema = Joi.object({
    categories: Joi.object().pattern(Joi.string(), Joi.array().items(Joi.string().valid('push', 'in_app', 'email', 'sms'))).required(),
  });

  const { error, value } = schema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });

  try {
    const pref = await Preference.upsert(req.params.userId, value.categories);
    res.json(pref);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;