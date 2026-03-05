// app/api/assignments/[id]/route.js
const { getAssignmentById, updateAssignment, deleteAssignment } = require("../../../../lib/store");
const { validateAssignment } = require("../../../../lib/validate");
import { NextResponse } from "next/server";

export async function GET(request, { params }) {
  const assignment = getAssignmentById(params.id);
  if (!assignment) return NextResponse.json({ success: false, message: `Assignment '${params.id}' not found.` }, { status: 404 });
  return NextResponse.json({ success: true, data: assignment });
}

export async function PUT(request, { params }) {
  const existing = getAssignmentById(params.id);
  if (!existing) return NextResponse.json({ success: false, message: `Assignment '${params.id}' not found.` }, { status: 404 });

  const body = await request.json().catch(() => null);
  if (!body || !Object.keys(body).length) return NextResponse.json({ success: false, message: "Body must be a non-empty JSON object." }, { status: 400 });

  const { id: _i, createdAt: _c, updatedAt: _u, ...updateData } = body;
  const { valid, errors } = validateAssignment(updateData, false);
  if (!valid) return NextResponse.json({ success: false, message: "Validation failed.", errors }, { status: 400 });

  const updated = updateAssignment(params.id, updateData);
  return NextResponse.json({ success: true, message: "Assignment updated.", data: updated });
}

export async function DELETE(request, { params }) {
  const deleted = deleteAssignment(params.id);
  if (!deleted) return NextResponse.json({ success: false, message: `Assignment '${params.id}' not found.` }, { status: 404 });
  return NextResponse.json({ success: true, message: `'${deleted.title}' deleted.`, data: deleted });
}
