from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from datetime import datetime
import os

app = Flask(__name__)
CORS(app)

MONGO_URI = os.environ.get("MONGO_URI", "mongodb://localhost:27017/shopeasy")
client     = MongoClient(MONGO_URI)
db         = client["shopeasy"]
orders_col = db["orders"]

@app.route("/orders", methods=["GET"])
def get_orders():
    orders = list(orders_col.find({}, {"_id": 0}).sort("createdAt", -1))
    return jsonify(orders)

@app.route("/orders", methods=["POST"])
def place_order():
    data = request.get_json()
    order = {
        "product":   data.get("product"),
        "quantity":  data.get("quantity"),
        "createdAt": datetime.utcnow().isoformat()
    }
    orders_col.insert_one(order)
    order.pop("_id", None)
    return jsonify(order), 201

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "service": "order-service"})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=3002, debug=False)