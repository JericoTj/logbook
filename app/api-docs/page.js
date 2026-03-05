"use client";
import { useEffect, useState } from "react";

export default function ApiDocs() {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui.css";
    document.head.appendChild(link);

    const script = document.createElement("script");
    script.src = "https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui-bundle.js";
    script.onload = () => {
      window.SwaggerUIBundle({
        url: "/api/swagger.json",
        dom_id: "#swagger-ui",
        presets: [window.SwaggerUIBundle.presets.apis, window.SwaggerUIBundle.SwaggerUIStandalonePreset],
        layout: "BaseLayout",
        docExpansion: "list",
      });
      setLoaded(true);
    };
    document.head.appendChild(script);
  }, []);

  return (
    <div className="min-h-screen bg-cream font-sans">
      <div className="bg-ink text-cream px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">📖</span>
          <div>
            <p className="font-display text-lg font-semibold">LogBook API Docs</p>
            <p className="text-slate-400 text-xs">OpenAPI 3.0 · Swagger UI</p>
          </div>
        </div>
        <a href="/" className="text-sm text-slate-400 hover:text-cream transition">← Back to App</a>
      </div>
      {!loaded && (
        <div className="flex items-center justify-center py-24 text-slate-400 text-sm gap-3">
          <div className="w-5 h-5 border-2 border-slate-300 border-t-ink rounded-full animate-spin"/>
          Loading Swagger UI…
        </div>
      )}
      <div id="swagger-ui" className="max-w-5xl mx-auto py-6 px-4"/>
    </div>
  );
}
