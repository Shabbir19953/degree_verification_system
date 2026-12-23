
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import Student from "@/app/models/student";
import connectDB from "@/app/lib/mongodb";
// import connectDB from "@/lib/mongodb";
// import Student from "@/models/Student";



// export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({
        verified: false,
        message: "Invalid student verification ID.",
      });
    }

    await connectDB();

    const student = await Student.findById(id).lean();

    if (!student || student.status !== "active") {
      return NextResponse.json({
        verified: false,
        message: "Student record not found or inactive.",
      });
    }

    return NextResponse.json({
      verified: true,
      student: {
        registrationNo: student.registrationNo,
        name: student.name,
        fatherName: student.fatherName,
        cgpa: student.cgpa,
        passingYear: student.passingYear,
        session: student.session,
      },
    });

  } catch (error) {
    console.error("Verification error:", error);

    return NextResponse.json(
      {
        verified: false,
        message: "Verification service is temporarily unavailable.",
      },
      { status: 500 }
    );
  }
}
