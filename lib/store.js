// lib/store.js
let assignments = [
  {
    id: "1",
    title: "Build REST API with Next.js",
    subject: "Web Development",
    description: "Design and implement a full CRUD REST API using Next.js API routes with Swagger documentation.",
    dueDate: "2025-04-30",
    status: "in-progress",
    priority: "high",
    createdAt: new Date("2025-01-10").toISOString(),
    updatedAt: new Date("2025-03-01").toISOString(),
  },
  {
    id: "2",
    title: "Database Design Assignment",
    subject: "Database Systems",
    description: "Create an ER diagram and normalise tables to 3NF for the university library system.",
    dueDate: "2025-03-20",
    status: "completed",
    priority: "medium",
    createdAt: new Date("2025-01-15").toISOString(),
    updatedAt: new Date("2025-02-18").toISOString(),
  },
  {
    id: "3",
    title: "Machine Learning Report",
    subject: "Artificial Intelligence",
    description: "Train and evaluate a classification model on the MNIST dataset. Submit a 10-page report.",
    dueDate: "2025-03-10",
    status: "pending",
    priority: "high",
    createdAt: new Date("2025-02-01").toISOString(),
    updatedAt: new Date("2025-02-01").toISOString(),
  },
  {
    id: "4",
    title: "Statistics Problem Set 4",
    subject: "Mathematics",
    description: "Hypothesis testing, confidence intervals, and regression analysis. 30 problems total.",
    dueDate: "2025-05-05",
    status: "pending",
    priority: "medium",
    createdAt: new Date("2025-02-20").toISOString(),
    updatedAt: new Date("2025-03-02").toISOString(),
  },
];

let nextId = 5;

function getAllAssignments() {
  return [...assignments];
}

function getAssignmentById(id) {
  return assignments.find((a) => a.id === String(id)) || null;
}

function createAssignment(data) {
  const now = new Date().toISOString();
  const assignment = {
    id: String(nextId++),
    title: data.title,
    subject: data.subject || "",
    description: data.description || "",
    dueDate: data.dueDate || "",
    status: data.status || "pending",
    priority: data.priority || "medium",
    createdAt: now,
    updatedAt: now,
  };
  assignments.push(assignment);
  return assignment;
}

function updateAssignment(id, data) {
  const index = assignments.findIndex((a) => a.id === String(id));
  if (index === -1) return null;
  assignments[index] = {
    ...assignments[index],
    ...data,
    id: assignments[index].id,
    createdAt: assignments[index].createdAt,
    updatedAt: new Date().toISOString(),
  };
  return assignments[index];
}

function deleteAssignment(id) {
  const index = assignments.findIndex((a) => a.id === String(id));
  if (index === -1) return null;
  const [deleted] = assignments.splice(index, 1);
  return deleted;
}

module.exports = { getAllAssignments, getAssignmentById, createAssignment, updateAssignment, deleteAssignment };
