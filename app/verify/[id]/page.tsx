import { Suspense } from "react";

type Props = {
  params: Promise<{ id: string }>;
};

type Student = {
  registrationNo: string;
  name: string;
  fatherName: string;
  cgpa: number;
  passingYear: number;
  session: string;
};

async function getStudent(id: string) {
  const baseURL = process.env.NEXT_PUBLIC_BASE_URL;

  if (!baseURL) {
    throw new Error("Verification URL is not configured.");
  }

  const response = await fetch(
    `${baseURL}/api/verify/${encodeURIComponent(id)}`,
    { cache: "no-store" }
  );

  if (!response.ok) {
    throw new Error("Verification service unavailable.");
  }

  return response.json();
}

async function VerificationResult({ params }: Props) {
  const { id } = await params;

  let result;

  try {
    result = await getStudent(id);
  } catch {
    throw new Error("Verification service is temporarily unavailable.");
  }

  const student: Student | undefined = result.student;

  if (!result.verified || !student) {
    return (
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
        <div className="text-6xl text-red-600">✕</div>

        <h1 className="mt-4 text-3xl font-bold text-red-600">
          NOT VERIFIED
        </h1>

        <p className="mt-3 text-slate-600">
          {result.message || "Student information could not be verified."}
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-lg">
      <div className="bg-green-600 p-6 text-center text-white">
        <div className="text-5xl">✓</div>

        <h1 className="mt-2 text-3xl font-bold">
          VERIFIED
        </h1>

        <p className="mt-2 text-green-100">
          Student record successfully verified.
        </p>
      </div>

      <div className="p-6">
        <h2 className="mb-5 text-xl font-bold text-slate-800">
          Student Information
        </h2>

        {[
          ["Registration Number", student.registrationNo],
          ["Student Name", student.name],
          ["Father Name", student.fatherName],
          ["CGPA", student.cgpa.toFixed(2)],
          ["Passing Year", String(student.passingYear)],
          ["Session", student.session],
        ].map(([label, value]) => (
          <div
            key={label}
            className="flex flex-col gap-1 border-b py-3 sm:flex-row sm:justify-between"
          >
            <span className="text-sm text-slate-500">
              {label}
            </span>

            <span className="font-semibold text-slate-800">
              {value}
            </span>
          </div>
        ))}

        <div className="mt-6 rounded-lg bg-green-50 p-4 text-center text-sm text-green-800">
          This record is available in the official student verification database.
        </div>
      </div>

      <div className="border-t p-4 text-center text-xs text-slate-500">
        Official Student Verification System
      </div>
    </div>
  );
}

export default function VerifyStudent({ params }: Props) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <Suspense
        fallback={
          <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
            <p className="text-lg font-medium text-slate-600">
              Verifying student record...
            </p>
          </div>
        }
      >
        <VerificationResult params={params} />
      </Suspense>
    </main>
  );
}