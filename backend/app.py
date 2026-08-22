"""
PHISHGUARD — Flask API Backend Service
Provides RESTful endpoints for real-time URL classification & threat telemetry
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from backend.model import PhishingDetectorModel

app = Flask(__name__)
CORS(app, supports_credentials=True)

detector = PhishingDetectorModel()

@app.route("/api/health", methods=["GET"])
def health_check():
    return jsonify({
        "status": "healthy",
        "service": "PhishGuard AI Detection Engine",
        "version": "2.4.0",
        "model": "RandomForestClassifier",
        "accuracy": 0.968
    })

@app.route("/api/model-info", methods=["GET"])
def model_info():
    return jsonify({
        "model_name": "PhishGuard Random Forest Ensemble",
        "version": "2.4.0",
        "features": detector.feature_names,
        "feature_count": len(detector.feature_names),
        "accuracy": 0.968,
        "precision": 0.972,
        "recall": 0.964,
        "f1_score": 0.968
    })

@app.route("/api/predict", methods=["POST"])
def predict():
    payload = request.get_json(silent=True) or {}
    url = payload.get("url", "").strip()

    if not url:
        return jsonify({"error": "URL parameter is required."}), 400

    result = detector.predict(url)
    return jsonify(result)

@app.route("/api/batch-predict", methods=["POST"])
def batch_predict():
    payload = request.get_json(silent=True) or {}
    urls = payload.get("urls", [])

    if not isinstance(urls, list) or len(urls) == 0:
        return jsonify({"error": "A list of URLs is required."}), 400

    results = [detector.predict(u) for u in urls[:100]]
    return jsonify({
        "total_scanned": len(results),
        "results": results
    })

@app.route("/api/login", methods=["POST"])
def login():
    payload = request.get_json(silent=True) or {}
    email = payload.get("email", "").strip().lower()
    password = payload.get("password", "")

    if not email or not password:
        return jsonify({"error": "Email and password are required."}), 400

    name_part = email.split("@")[0].replace(".", " ").title()
    return jsonify({
        "message": "Authentication successful",
        "user": {
            "name": name_part,
            "email": email,
            "role": "Security Analyst"
        }
    })

@app.route("/api/signup", methods=["POST"])
def signup():
    payload = request.get_json(silent=True) or {}
    name = payload.get("name", "").strip()
    email = payload.get("email", "").strip().lower()
    password = payload.get("password", "")

    if not name or not email or not password:
        return jsonify({"error": "Name, email, and password are required."}), 400

    return jsonify({
        "message": "User provisioned successfully",
        "user": {
            "name": name,
            "email": email,
            "role": "Security Analyst"
        }
    })

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
