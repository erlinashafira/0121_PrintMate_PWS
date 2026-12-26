const { Op } = require('sequelize');
const { Pelanggan, Pesanan } = require('../models');

const NO_HP_REGEX = /^\d{10,15}$/;

const parsePositiveInt = (value) => {
  if (typeof value === 'boolean' || value === null || value === undefined || value === '') {
    return null;
  }
  const num = Number(value);
  return Number.isInteger(num) && num > 0 ? num : null;
};
