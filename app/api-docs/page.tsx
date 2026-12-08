"use client";

import dynamic from "next/dynamic";
import "swagger-ui-react/swagger-ui.css";

// Dynamically import SwaggerUI to avoid SSR issues
const SwaggerUI = dynamic(() => import("swagger-ui-react"), { ssr: false });

export default function ApiDocsPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="bg-[#151613] text-white p-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">YMBA API Documentation</h1>
        <a href="/" className="text-sm hover:underline text-lime">Back to App</a>
      </div>
      <div className="p-8 max-w-6xl mx-auto">
        <SwaggerUI url="/openapi.json" />
      </div>
    </div>
  );
}