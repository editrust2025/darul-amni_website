#!/usr/bin/env python3
"""
Lightweight development web server & API for Daru-l-Amni Institute Web Application.
Supports:
  - Static file serving with CORS and cache headers
  - Study Materials API:
      GET  /api/materials           -> List study materials
      POST /api/materials/upload    -> Tutor file upload (JSON + Base64 or multipart)
      POST /api/materials/download  -> Increment download count
      POST /api/materials/delete    -> Remove material by ID
Runs on http://localhost:3000
"""

import http.server
import socketserver
import json
import base64
import os
import sys
import uuid
import datetime

PORT = 3000
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MATERIALS_JSON_PATH = os.path.join(BASE_DIR, "assets", "data", "materials.json")
UPLOADS_DIR = os.path.join(BASE_DIR, "uploads", "materials")

os.makedirs(UPLOADS_DIR, exist_ok=True)


def load_env_file(filename=".env.local"):
    env_path = os.path.join(BASE_DIR, filename)
    if not os.path.exists(env_path):
        return
    with open(env_path, "r", encoding="utf-8") as f:
        for raw_line in f:
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, val = line.split("=", 1)
            key = key.strip()
            val = val.strip().strip('"').strip("'")
            if key and key not in os.environ:
                os.environ[key] = val


load_env_file(".env.local")
from email_service import (
    validate_enrollment,
    send_enrollment_emails,
    build_whatsapp_url,
)

def load_materials():
    if os.path.exists(MATERIALS_JSON_PATH):
        try:
            with open(MATERIALS_JSON_PATH, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            return []
    return []

def save_materials(materials):
    os.makedirs(os.path.dirname(MATERIALS_JSON_PATH), exist_ok=True)
    with open(MATERIALS_JSON_PATH, "w", encoding="utf-8") as f:
        json.dump(materials, f, indent=2, ensure_ascii=False)

class DarulAmniHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Enable CORS and caching headers for local testing
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, DELETE')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

    def do_GET(self):
        if self.path.startswith("/api/materials"):
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.end_headers()
            materials = load_materials()
            self.wfile.write(json.dumps(materials).encode("utf-8"))
            return

        # Fallback to standard static file serving
        return super().do_GET()

    def do_POST(self):
        if self.path == "/api/enroll":
            content_length = int(self.headers.get("Content-Length", 0))
            body = self.rfile.read(content_length)
            try:
                data = json.loads(body.decode("utf-8"))
            except Exception:
                self.send_response(400)
                self.send_header("Content-Type", "application/json; charset=utf-8")
                self.end_headers()
                self.wfile.write(json.dumps({"success": False, "error": "Invalid JSON body."}).encode("utf-8"))
                return

            errors = validate_enrollment(data)
            if errors:
                self.send_response(400)
                self.send_header("Content-Type", "application/json; charset=utf-8")
                self.end_headers()
                self.wfile.write(json.dumps({"success": False, "errors": errors, "error": "; ".join(errors)}).encode("utf-8"))
                return

            payload = {
                "submissionType": data["submissionType"],
                "studentName": str(data["studentName"]).strip(),
                "studentAge": int(data["studentAge"]),
                "track": str(data["track"]).strip(),
                "quranLevel": str(data["quranLevel"]).strip(),
                "program": str(data["program"]).strip(),
                "format": str(data["format"]).strip(),
                "preferredSchedule": str(data["preferredSchedule"]).strip(),
                "email": str(data["email"]).strip().lower(),
                "whatsapp": str(data["whatsapp"]).strip(),
            }

            student_res, admin_res, wa_url = send_enrollment_emails(payload)
            admin_ok = bool(admin_res.get("ok"))
            student_ok = bool(student_res.get("ok"))

            if admin_ok:
                self.send_response(200)
                self.send_header("Content-Type", "application/json; charset=utf-8")
                self.end_headers()
                self.wfile.write(json.dumps({
                    "success": True,
                    "whatsappUrl": wa_url,
                    "studentEmailSent": student_ok,
                    "message": "Application received. Admissions team has been notified."
                }).encode("utf-8"))
                return

            if student_ok:
                self.send_response(200)
                self.send_header("Content-Type", "application/json; charset=utf-8")
                self.end_headers()
                self.wfile.write(json.dumps({
                    "success": True,
                    "whatsappUrl": wa_url,
                    "studentEmailSent": True,
                    "message": "Application received. Please complete confirmation via WhatsApp."
                }).encode("utf-8"))
                return

            self.send_response(500)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.end_headers()
            self.wfile.write(json.dumps({
                "success": False,
                "whatsappUrl": wa_url,
                "error": admin_res.get("error") or student_res.get("error") or "Email delivery failed. Please use the WhatsApp link to confirm your application directly."
            }).encode("utf-8"))
            return

        if self.path == "/api/materials/upload":
            content_length = int(self.headers.get('Content-Length', 0))
            body = self.rfile.read(content_length)
            try:
                data = json.loads(body.decode('utf-8'))
                title = data.get("title", "").strip()
                title_ar = data.get("titleAr", "").strip()
                category = data.get("category", "qaida")
                category_label = data.get("categoryLabel", "General")
                description = data.get("description", "").strip()
                tutor_name = data.get("uploadedBy", "Tutor (Daru-l-Amni)")
                file_name = data.get("fileName", f"material-{uuid.uuid4().hex[:6]}.pdf")
                file_base64 = data.get("fileBase64", "")

                if not title or not file_base64:
                    self.send_response(400)
                    self.send_header("Content-Type", "application/json")
                    self.end_headers()
                    self.wfile.write(json.dumps({"error": "Title and file data are required"}).encode("utf-8"))
                    return

                # Decode and write file
                if "," in file_base64:
                    file_base64 = file_base64.split(",", 1)[1]
                file_bytes = base64.b64decode(file_base64)

                # Clean filename
                clean_name = "".join(c for c in file_name if c.isalnum() or c in ".-_").strip()
                if not clean_name:
                    clean_name = f"material-{uuid.uuid4().hex[:6]}.dat"

                # Ensure uniqueness if already exists
                save_path = os.path.join(UPLOADS_DIR, clean_name)
                counter = 1
                base, ext = os.path.splitext(clean_name)
                while os.path.exists(save_path):
                    clean_name = f"{base}_{counter}{ext}"
                    save_path = os.path.join(UPLOADS_DIR, clean_name)
                    counter += 1

                with open(save_path, "wb") as f:
                    f.write(file_bytes)

                size_kb = len(file_bytes) / 1024
                size_str = f"{size_kb:.1f} KB" if size_kb < 1024 else f"{(size_kb/1024):.2f} MB"

                # Detect friendly extension
                ext_upper = ext.replace(".", "").upper()
                file_type_label = f"{ext_upper} Document" if ext_upper else "Study File"

                new_item = {
                    "id": f"mat-{uuid.uuid4().hex[:8]}",
                    "title": title,
                    "titleAr": title_ar,
                    "category": category,
                    "categoryLabel": category_label,
                    "description": description,
                    "fileUrl": f"/uploads/materials/{clean_name}",
                    "fileName": clean_name,
                    "fileType": file_type_label,
                    "fileSize": size_str,
                    "uploadedBy": tutor_name,
                    "uploadDate": datetime.date.today().isoformat(),
                    "downloads": 0
                }

                materials = load_materials()
                materials.insert(0, new_item)
                save_materials(materials)

                self.send_response(201)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(json.dumps({"success": True, "material": new_item}).encode("utf-8"))
            except Exception as e:
                self.send_response(500)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(json.dumps({"error": str(e)}).encode("utf-8"))
            return

        if self.path == "/api/materials/download":
            content_length = int(self.headers.get('Content-Length', 0))
            body = self.rfile.read(content_length)
            try:
                data = json.loads(body.decode('utf-8'))
                mat_id = data.get("id")
                materials = load_materials()
                for m in materials:
                    if m.get("id") == mat_id:
                        m["downloads"] = m.get("downloads", 0) + 1
                        break
                save_materials(materials)
                self.send_response(200)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(json.dumps({"success": True}).encode("utf-8"))
            except Exception as e:
                self.send_response(500)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(json.dumps({"error": str(e)}).encode("utf-8"))
            return

        if self.path == "/api/materials/delete":
            content_length = int(self.headers.get('Content-Length', 0))
            body = self.rfile.read(content_length)
            try:
                data = json.loads(body.decode('utf-8'))
                mat_id = data.get("id")
                materials = load_materials()
                new_materials = [m for m in materials if m.get("id") != mat_id]
                save_materials(new_materials)
                self.send_response(200)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(json.dumps({"success": True}).encode("utf-8"))
            except Exception as e:
                self.send_response(500)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(json.dumps({"error": str(e)}).encode("utf-8"))
            return

        self.send_response(404)
        self.end_headers()

def run():
    os.chdir(BASE_DIR)
    socketserver.TCPServer.allow_reuse_address = True
    handler = DarulAmniHTTPRequestHandler
    with socketserver.ThreadingTCPServer(("", PORT), handler) as httpd:
        httpd.daemon_threads = True
        url = f"http://localhost:{PORT}"
        print(f"\n=======================================================")
        print(f"  Daru-l-Amni Institute Web Server & Materials API")
        print(f"  Arabic: مَعْهَدُ دَارِ الأَمْنِ لِتَحْفِيظِ القُرْآن والسُنَّة")
        print(f"  Admissions WhatsApp: +2348168599819")
        print(f"  Study Materials: {url}/#materials")
        print(f"  Server URL: {url}")
        print(f"=======================================================\n")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nServer shutting down gracefully.")
            sys.exit(0)

if __name__ == "__main__":
    run()
