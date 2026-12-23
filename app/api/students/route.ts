
import connectDB from "@/app/lib/mongodb";
import Student from "@/app/models/student";
import { NextResponse } from "next/server";


export async function POST(request: Request) {
  try {
    await connectDB();

    const data = await request.json();

    const {
      registrationNo,
      name,
      fatherName,
      cgpa,
      passingYear,
      session,
    } = data;

    if (
      !registrationNo?.trim() ||
      !name?.trim() ||
      !fatherName?.trim() ||
      cgpa === undefined ||
      !Number.isFinite(Number(cgpa)) ||
      !passingYear ||
      !Number.isInteger(Number(passingYear)) ||
      !session?.trim()
    ) {
      return NextResponse.json(
        { error: "Please provide valid student information." },
        { status: 400 }
      );
    }

    const numericCGPA = Number(cgpa);

    if (numericCGPA < 0 || numericCGPA > 4) {
      return NextResponse.json(
        { error: "CGPA must be between 0 and 4." },
        { status: 400 }
      );
    }

    const student = await Student.create({
      registrationNo: registrationNo.trim(),
      name: name.trim(),
      fatherName: fatherName.trim(),
      cgpa: numericCGPA,
      passingYear: Number(passingYear),
      session: session.trim(),
    });

    return NextResponse.json({
      success: true,
      verificationId: student._id.toString(),
      message: "Student registered successfully.",
    });

  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return NextResponse.json(
        { error: "Registration number already exists." },
        { status: 409 }
      );
    }

    console.error("Student registration error:", error);

    return NextResponse.json(
      { error: "Unable to register student." },
      { status: 500 }
    );
  }
}
