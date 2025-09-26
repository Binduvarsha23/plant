from flask import Flask, request, jsonify
from ultralytics import YOLO
import os
from pymongo import MongoClient
from flask_cors import CORS

app = Flask(__name__)
CORS(app, origins=["http://localhost:3000"])  # Allow cross-origin requests from React frontend

# MongoDB Atlas URI (Update with your credentials if necessary)
MONGO_URI = "mongodb+srv://chandu:Bindu%40varsha939@chandukanakamedala.bo27pqr.mongodb.net/?retryWrites=true&w=majority&appName=ChanduKanakamedala"  # Assuming MongoDB is running locally. Modify if using Atlas.

# Connect to MongoDB
try:
    client = MongoClient(MONGO_URI)
    db = client["Pesticides"]
    collection = db["Pest"]
    print("✅ Connected to MongoDB successfully!")
except Exception as e:
    print(f"❌ MongoDB Connection Error: {e}")
    client = None

# Load YOLO Model
try:
    model = YOLO("src/best.pt")  # Assuming 'best.pt' is your YOLO model file
    print("✅ Model Loaded Successfully!")
except Exception as e:
    print(f"❌ Error loading model: {e}")
    model = None

# Helper function to check if a value is an object type (dict or list)
def is_object(value):
    return isinstance(value, (dict, list))

@app.route('/predict', methods=['POST'])
def predict():
    print("Received a POST request")  # Debugging message
    if not model:
        print("Model not loaded!")  # Debugging message
        return jsonify({'error': 'Model not loaded properly'}), 500

    if 'image' not in request.files:
        print("No image uploaded!")  # Debugging message
        return jsonify({'error': 'No image uploaded'}), 400

    image = request.files['image']
    if image.filename == '':
        print("No file selected!")  # Debugging message
        return jsonify({'error': 'No selected file'}), 400

    # Save image temporarily
    upload_folder = 'uploads'
    os.makedirs(upload_folder, exist_ok=True)
    image_path = os.path.join(upload_folder, image.filename)
    image.save(image_path)
    print(f"Image saved to {image_path}")  # Debugging message

    try:
        # Run YOLO Model
        results = model(image_path)
        disease_name = None
        
        for result in results:
            if len(result.boxes.cls) > 0:
                detected_class = int(result.boxes.cls[0])  
                disease_name = model.names[detected_class]  # Get the disease name from the YOLO model
                print(f"✅ Detected Disease: {disease_name}")  # Debugging message
                break  

        # Remove image after processing
        if os.path.exists(image_path):
            os.remove(image_path)

        if disease_name:
            return jsonify({
                "disease_name": disease_name,
                "success": True
            })
        else:
            return jsonify({'disease_name': 'No Disease', 'success': True})  # No disease detected, returning "Healthy"

    except Exception as e:
        # Ensure Image Cleanup in Case of Error
        if os.path.exists(image_path):
            os.remove(image_path)

        print(f"❌ Inference Error: {str(e)}")  # Debugging message
        return jsonify({'error': f'Inference error: {str(e)}'}), 500

if __name__ == '__main__':
    app.run(debug=True,use_reloader=False, port=5001)  # Run the Flask app on port 5001