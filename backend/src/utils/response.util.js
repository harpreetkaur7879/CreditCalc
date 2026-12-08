'use strict';

function sendSuccess(res, { statusCode = 200, message, data }) {
  return res.status(statusCode).json({ success: true, message, data });
}

function sendError(res, { statusCode, code, message, details }) {
  const error = details ? { code, details } : { code };
  return res.status(statusCode).json({ success: false, message, error });
}

module.exports = { sendSuccess, sendError };
