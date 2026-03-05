// lib/validate.js
const VALID_STATUSES = ["pending", "in-progress", "completed", "cancelled"];
const VALID_PRIORITIES = ["low", "medium", "high"];

function validateAssignment(body, requireAll = true) {
  const errors = [];
  if (requireAll && !body.title) errors.push("'title' is required.");
  if (body.title !== undefined && (typeof body.title !== "string" || !body.title.trim())) errors.push("'title' must be a non-empty string.");
  if (body.dueDate && isNaN(new Date(body.dueDate).getTime())) errors.push("'dueDate' must be a valid date.");
  if (body.status !== undefined && !VALID_STATUSES.includes(body.status)) errors.push(`'status' must be one of: ${VALID_STATUSES.join(", ")}.`);
  if (body.priority !== undefined && !VALID_PRIORITIES.includes(body.priority)) errors.push(`'priority' must be one of: ${VALID_PRIORITIES.join(", ")}.`);
  return { valid: errors.length === 0, errors };
}

module.exports = { validateAssignment };
