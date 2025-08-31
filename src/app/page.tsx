"use client";

import PDFBuilder from "./components/PDFBuilder";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-gray-900 mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            PDF Builder Demo
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Create beautiful, custom PDFs with your information and branding in seconds
          </p>
        </div>
        
        <PDFBuilder />
      </div>
    </div>
  );
}
