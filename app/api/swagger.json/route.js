import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(spec);
}

const spec = {
  openapi: "3.0.0",
  info: { title: "Assignment LogBook API", version: "1.0.0", description: "CRUD API for managing student assignments." },
  servers: [{ url: "http://localhost:3000", description: "Local" }],
  tags: [{ name: "Assignments" }],
  paths: {
    "/api/assignments": {
      get: {
        tags: ["Assignments"], summary: "List all assignments", operationId: "listAssignments",
        parameters: [
          { name: "status", in: "query", schema: { type: "string", enum: ["pending","in-progress","completed","cancelled"] } },
          { name: "priority", in: "query", schema: { type: "string", enum: ["low","medium","high"] } },
          { name: "search", in: "query", schema: { type: "string" } },
        ],
        responses: { 200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/ListResponse" } } } } },
      },
      post: {
        tags: ["Assignments"], summary: "Create assignment", operationId: "createAssignment",
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/AssignmentInput" } } } },
        responses: {
          201: { description: "Created", content: { "application/json": { schema: { $ref: "#/components/schemas/SingleResponse" } } } },
          400: { description: "Validation error" },
        },
      },
    },
    "/api/assignments/{id}": {
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
      get: {
        tags: ["Assignments"], summary: "Get assignment by ID",
        responses: { 200: { description: "OK" }, 404: { description: "Not found" } },
      },
      put: {
        tags: ["Assignments"], summary: "Update assignment",
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/AssignmentUpdateInput" } } } },
        responses: { 200: { description: "OK" }, 400: { description: "Validation error" }, 404: { description: "Not found" } },
      },
      delete: {
        tags: ["Assignments"], summary: "Delete assignment",
        responses: { 200: { description: "Deleted" }, 404: { description: "Not found" } },
      },
    },
  },
  components: {
    schemas: {
      Assignment: {
        type: "object",
        properties: {
          id: { type: "string" }, title: { type: "string" }, subject: { type: "string" },
          description: { type: "string" }, dueDate: { type: "string", format: "date" },
          status: { type: "string", enum: ["pending","in-progress","completed","cancelled"] },
          priority: { type: "string", enum: ["low","medium","high"] },
          createdAt: { type: "string", format: "date-time" }, updatedAt: { type: "string", format: "date-time" },
        },
      },
      AssignmentInput: {
        type: "object", required: ["title"],
        properties: {
          title: { type: "string" }, subject: { type: "string" }, description: { type: "string" },
          dueDate: { type: "string", format: "date" },
          status: { type: "string", enum: ["pending","in-progress","completed","cancelled"] },
          priority: { type: "string", enum: ["low","medium","high"] },
        },
      },
      AssignmentUpdateInput: {
        type: "object",
        properties: {
          title: { type: "string" }, subject: { type: "string" }, description: { type: "string" },
          dueDate: { type: "string", format: "date" },
          status: { type: "string", enum: ["pending","in-progress","completed","cancelled"] },
          priority: { type: "string", enum: ["low","medium","high"] },
        },
      },
      ListResponse: { type: "object", properties: { success: { type: "boolean" }, count: { type: "integer" }, data: { type: "array", items: { $ref: "#/components/schemas/Assignment" } } } },
      SingleResponse: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" }, data: { $ref: "#/components/schemas/Assignment" } } },
    },
  },
};
