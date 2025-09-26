import React, { useState } from "react";
import axios from 'axios';

const Plant = () => {
    const [prediction, setPrediction] = useState([]);
    const [disease, setDisease] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();

        setDisease("");
        setPrediction([]);

        const formData = new FormData();
        const imageInput = document.getElementById("imageInput");
        formData.append("image", imageInput.files[0]);

        setLoading(true);

        try {
            const response = await fetch("http://127.0.0.1:5001/predict", {
                method: "POST",
                body: formData,
            });

            const data = await response.json();
            setLoading(false);

            if (data.success) {
                setDisease(data.disease_name);
                handleData(data.disease_name);
            } else {
                setDisease("Unable to detect disease.");
            }
        } catch (error) {
            setLoading(false);
            setDisease("Error while detecting disease.");
        }
    };

    const handleData = async (disease) => {
        try {
            const response = await axios.post('http://localhost:5000/get-details-of-disease', { disease });

            if (response.data.success) {
                setPrediction(response.data.bundle);
            } else {
                setPrediction([]);
            }
        } catch (error) {
            setPrediction([]);
        }
    };

    const generateDiseaseDetails = () => {
        let imageUrl = prediction?.image ? prediction.image : "";

        return (
            <>
                {disease && (
                    <div className="disease-header">
                        <h2>Detected Disease: <span className="highlight">{disease}</span></h2>
                    </div>
                )}

                {prediction && prediction.disease && (
                    <div className="details-container">
                        <div className="image-section">
                            {imageUrl && (
                                <div className="uploaded-image">
                                    <h3>Uploaded Image</h3>
                                    <img src={imageUrl} alt="Uploaded Plant Image" />
                                </div>
                            )}
                        </div>

                        <div className="details-section">
                            <div className="detail-card">
                                <h3>Plant Information</h3>
                                <p><strong>Plant Name: </strong>{prediction.plant_name || "N/A"}</p>
                                <p><strong>Scientific Name: </strong>{prediction.scientific_name || "N/A"}</p>
                            </div>

                            <div className="detail-card">
                                <h3>Symptoms</h3>
                                {Array.isArray(prediction.symptoms) && prediction.symptoms.length > 0
                                    ? prediction.symptoms.map((symp, index) => <p key={index}>{symp}</p>)
                                    : <p>No symptoms available</p>
                                }
                            </div>

                            <div className="detail-card">
                                <h3>Pesticides</h3>
                                {Array.isArray(prediction.pesticides) && prediction.pesticides.length > 0
                                    ? <p>{prediction.pesticides.join(', ')}</p>
                                    : <p>No pesticides available</p>
                                }
                            </div>

                            <div className="detail-card">
                                <h3>Natural Treatment</h3>
                                <p><strong>Urea Preparation: </strong>{prediction.natural_treatment?.urea_preparation || "Not available"}</p>
                                <h4>Other Methods:</h4>
                                {Array.isArray(prediction.natural_treatment?.other_methods) && prediction.natural_treatment.other_methods.length > 0
                                    ? prediction.natural_treatment.other_methods.map((method, index) => <p key={index}>{method}</p>)
                                    : <p>No other methods available</p>
                                }
                            </div>

                            <div className="detail-card">
                                <h3>Preventive Measures</h3>
                                {Array.isArray(prediction.preventive_measures) && prediction.preventive_measures.length > 0
                                    ? <ul>
                                        {prediction.preventive_measures.map((measure, index) => <li key={index}>{measure}</li>)}
                                      </ul>
                                    : <p>No preventive measures available</p>
                                }
                            </div>

                            <div className="detail-card">
                                <h3>Recommended Crop Rotation</h3>
                                {Array.isArray(prediction.recommended_crop_rotation) && prediction.recommended_crop_rotation.length > 0
                                    ? <ul>
                                        {prediction.recommended_crop_rotation.map((crop, index) => <li key={index}>{crop}</li>)}
                                      </ul>
                                    : <p>No crop rotation recommendations available</p>
                                }
                            </div>
                        </div>
                    </div>
                )}
            </>
        );
    };

    return (
        <div
        style={{
            fontFamily: "Arial, sans-serif",
            padding: "20px",
            maxWidth: "1000px",
            margin: "0 auto",
        }}
    >
        <h1 style={{ textAlign: "center", color: "#4CAF50" }}>
            Plant Disease Detection
        </h1>
        <form
            id="uploadForm"
            onSubmit={handleSubmit}
            encType="multipart/form-data"
            style={{ textAlign: "center", marginBottom: "20px" }}
        >
            <input
                type="file"
                id="imageInput"
                name="image"
                accept="image/*"
                required
                style={{
                    padding: "10px",
                    border: "1px solid #ccc",
                    borderRadius: "4px",
                }}
            />
            <button
                type="submit"
                disabled={loading}
                style={{
                    backgroundColor: "#4CAF50",
                    color: "#fff",
                    padding: "10px 20px",
                    borderRadius: "4px",
                    marginLeft: "10px",
                    cursor: loading ? "not-allowed" : "pointer",
                }}
            >
                {loading ? "Loading..." : "Submit"}
            </button>
        </form>

        {/* Display Disease Details */}
        <div
            id="result"
            style={{
                width:"850px",
                marginTop: "20px",
                maxHeight: "370px", // Set a maximum height
                overflowY: "auto", // Enable vertical scrolling
                padding: "10px",
                border: "1px solid #ccc",
                borderRadius: "8px",
                boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
                backgroundColor: "#f9f9f9",
            }}
        >
            {generateDiseaseDetails()}
        </div>
    </div>
    );
};

export default Plant;