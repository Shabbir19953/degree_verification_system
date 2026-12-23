"use client";

import { useRef, useState } from "react";
import QRCode from "qrcode";
import JsBarcode from "jsbarcode";

type Student = {
  registrationNo: string;
  name: string;
  fatherName: string;
  cgpa: string;
  passingYear: string;
  session: string;
};

export default function Home() {
  const [student, setStudent] = useState<Student>({
    registrationNo: "",
    name: "",
    fatherName: "",
    cgpa: "",
    passingYear: "",
    session: "",
  });

  const [generated, setGenerated] = useState(false);
  const [inProgress, setInProgress] = useState(false);

  const qrRef = useRef<HTMLCanvasElement>(null);
  const barcodeRef = useRef<SVGSVGElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setStudent({
      ...student,
      [e.target.name]: e.target.value,
    });
    setGenerated(false);
  };

  const generateCodes = async () => {
    const isEmpty = Object.values(student).some((value) => !value.trim());

    if (isEmpty) {
      alert("Please fill all student information.");
      return;
    }

    const cgpaNumber = Number(student.cgpa);
    const passingYearNumber = Number(student.passingYear);

    if (Number.isNaN(cgpaNumber) || Number.isNaN(passingYearNumber)) {
      alert("Please enter valid numbers for CGPA and Passing Year.");
      return;
    }

    setInProgress(true);
    setGenerated(false);

    try {
      // 1. Save student information in database
      const response = await fetch("/api/students", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...student,
          cgpa: cgpaNumber,
          passingYear: passingYearNumber,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        alert(result.error || "Student registration failed.");
        return;
      }

      // 2. Build verification URL
      const verificationURL = `${window.location.origin}/verify/${result.verificationId}`;

      // 3. Generate QR Code
      if (qrRef.current) {
        await QRCode.toCanvas(qrRef.current, verificationURL, {
          width: 250,
          margin: 2,
          errorCorrectionLevel: "H",
        });
      }

      // 4. Generate Barcode (single call)
      if (barcodeRef.current) {
        JsBarcode(barcodeRef.current, verificationURL, {
          format: "CODE128",
          width: 2,
          height: 80,
          displayValue: false,
          margin: 10,
        });
      }

      setGenerated(true);
      alert("Student registered and codes generated!");
    } catch (error) {
      console.error(error);
      alert("Something went wrong.");
    } finally {
      // Always runs whether the request succeeds or fails
      setInProgress(false);
    }
  };

  // Download QR Code
  const downloadQR = () => {
    if (!qrRef.current) return;

    const link = document.createElement("a");
    link.download = `${student.registrationNo}-QR.png`;
    link.href = qrRef.current.toDataURL("image/png");
    link.click();
  };

  // Download Barcode
  const downloadBarcode = () => {
    if (!barcodeRef.current) return;

    const svgData = new XMLSerializer().serializeToString(barcodeRef.current);
    const blob = new Blob([svgData], {
      type: "image/svg+xml;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${student.registrationNo}-Barcode.svg`;
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-10">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-slate-800">
            Student QR & Barcode Generator
          </h1>

          <p className="mt-2 text-slate-500">
            {inProgress
              ? "inProgress"
              : "Generate student identification codes easily."}
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          {/* Student Form */}
          <section className="rounded-xl bg-white p-6 shadow">
            <h2 className="mb-5 text-xl font-semibold text-slate-800">
              Student Information
            </h2>

            <div className="space-y-4">
              {[
                {
                  label: "Registration Number",
                  name: "registrationNo",
                  placeholder: "e.g. 2022-GU-001",
                },
                {
                  label: "Student Name",
                  name: "name",
                  placeholder: "Enter student name",
                },
                {
                  label: "Father Name",
                  name: "fatherName",
                  placeholder: "Enter father name",
                },
                {
                  label: "CGPA",
                  name: "cgpa",
                  placeholder: "e.g. 3.45",
                },
                {
                  label: "Passing Year",
                  name: "passingYear",
                  placeholder: "e.g. 2026",
                },
                {
                  label: "Session",
                  name: "session",
                  placeholder: "e.g. Fall 2022 - Spring 2026",
                },
              ].map((field) => (
                <div key={field.name}>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    {field.label}
                  </label>

                  <input
                    type="text"
                    name={field.name}
                    value={student[field.name as keyof Student]}
                    onChange={handleChange}
                    placeholder={field.placeholder}
                    disabled={inProgress}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                  />
                </div>
              ))}

              <button
                onClick={generateCodes}
                disabled={inProgress}
                className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400"
              >
                {inProgress ? "inProgress..." : "Generate QR & Barcode"}
              </button>
            </div>
          </section>

          {/* Generated Codes */}
          <section className="rounded-xl bg-white p-6 shadow">
            <h2 className="mb-5 text-xl font-semibold text-slate-800">
              Generated Codes
            </h2>

            <div className="space-y-6">
              {/* QR Code */}
              <div className="rounded-lg border border-slate-200 p-4 text-center">
                <h3 className="mb-3 font-semibold text-slate-700">
                  Student QR Code
                </h3>

                <canvas ref={qrRef} className="mx-auto max-w-full" />

                {generated && (
                  <button
                    onClick={downloadQR}
                    className="mt-4 rounded-lg bg-green-600 px-5 py-2 text-sm font-medium text-white hover:bg-green-700"
                  >
                    Download QR Code
                  </button>
                )}
              </div>

              {/* Barcode */}
              <div className="rounded-lg border border-slate-200 p-4 text-center">
                <h3 className="mb-3 font-semibold text-slate-700">
                  Student Barcode
                </h3>

                <div className="flex justify-center overflow-hidden">
                  <svg ref={barcodeRef} />
                </div>

                {generated && (
                  <button
                    onClick={downloadBarcode}
                    className="mt-4 rounded-lg bg-green-600 px-5 py-2 text-sm font-medium text-white hover:bg-green-700"
                  >
                    Download Barcode
                  </button>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}