// app/api/assignments/route.js
const { getAllAssignments, createAssignment } = require("../../../lib/store");
const { validateAssignment } = require("../../../lib/validate");
import { NextResponse } from "next/server";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const status   = searchParams.get("status");
  const priority = searchParams.get("priority");
  const search   = searchParams.get("search");

  let data = getAllAssignments();
  if (status)   data = data.filter((a) => a.status === status);
  if (priority) data = data.filter((a) => a.priority === priority);
  if (search) {
    const q = search.toLowerCase();
    data = data.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.subject.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q)
    );
  }
  return NextResponse.json({ success: true, count: data.length, data });
}

export async function POST(request) {
  const body = await request.json().catch(() => null);
  if (!body) return NextResponse.json({ success: false, message: "Invalid JSON body." }, { status: 400 });

  const { valid, errors } = validateAssignment(body, true);
  if (!valid) return NextResponse.json({ success: false, message: "Validation failed.", errors }, { status: 400 });

  const assignment = createAssignment(body);
  return NextResponse.json({ success: true, message: "Assignment created.", data: assignment }, { status: 201 });
}
