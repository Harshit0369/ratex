import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcrypt";
import { connectToDatabase } from "../../../../lib/db";
import User from "../../../../lib/userModel";

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1).optional(),
});

export async function POST(request) {
  try {
    const body = await request.json();
    const parsed = signupSchema.parse(body);
    await connectToDatabase();
    const existing = await User.findOne({ email: parsed.email.toLowerCase() });
    if (existing) {
      return NextResponse.json({ error: "Email already in use" }, { status: 400 });
    }
    const passwordHash = await bcrypt.hash(parsed.password, 10);
    const user = await User.create({
      email: parsed.email.toLowerCase(),
      passwordHash,
      name: parsed.name,
    });
    return NextResponse.json({ id: user._id.toString(), email: user.email }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.flatten() }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to sign up" }, { status: 500 });
  }
}
