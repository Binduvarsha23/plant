import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Weather.css";

const Weather = () => {
  const [location, setLocation] = useState("Tanuku");
  const [result, setResult] = useState("");
  const [selectedCrop, setSelectedCrop] = useState("grape");


  const apiKey = "c902e933dd1c439e984153624252801";

  const cropConditions = {
    grape: { minTemp: 15, maxTemp: 35, maxHumidity: 75, rainfallThreshold: 30, sunReq: "full sun", baseWaterRequirement: 30 },
    potato: { minTemp: 10, maxTemp: 25, maxHumidity: 80, rainfallThreshold: 40, sunReq: "partial sun", baseWaterRequirement: 25 },
    tomato: { minTemp: 20, maxTemp: 30, maxHumidity: 70, rainfallThreshold: 20, sunReq: "full sun", baseWaterRequirement: 20 },
    cherry: { minTemp: 5, maxTemp: 25, maxHumidity: 75, rainfallThreshold: 50, sunReq: "full sun", baseWaterRequirement: 35 },
    strawberry: { minTemp: 15, maxTemp: 25, maxHumidity: 80, rainfallThreshold: 25, sunReq: "full sun", baseWaterRequirement: 25 },
    corn: { minTemp: 18, maxTemp: 35, maxHumidity: 70, rainfallThreshold: 35, sunReq: "full sun", baseWaterRequirement: 40 },
    orange: { minTemp: 15, maxTemp: 30, maxHumidity: 70, rainfallThreshold: 30, sunReq: "full sun", baseWaterRequirement: 30 },
    cucumber: { minTemp: 18, maxTemp: 30, maxHumidity: 85, rainfallThreshold: 20, sunReq: "full sun", baseWaterRequirement: 25 },
    wheat: { minTemp: 10, maxTemp: 22, maxHumidity: 75, rainfallThreshold: 35, sunReq: "full sun", baseWaterRequirement: 20 },
    rice: { minTemp: 22, maxTemp: 35, maxHumidity: 85, rainfallThreshold: 60, sunReq: "full sun", baseWaterRequirement: 50 },
  };

  const calculateWaterRequirement = (cropCondition, rainfall, temperature) => {
    let adjustment = 0;
    if (temperature > cropCondition.maxTemp) {
      adjustment += 5;
    } else if (temperature < cropCondition.minTemp) {
      adjustment -= 5;
    }
    return Math.max(0, cropCondition.baseWaterRequirement - rainfall / 2 + adjustment);
  };

  const fetchWeather = async () => {
    if (!location.trim()) {
      setResult("⚠ Please enter a location!");
      return;
    }
    const apiUrl =`https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${location}&days=7`;
    try {
      const response = await axios.get(apiUrl);
      processWeatherData(response.data);
    } catch (error) {
      setResult("Error fetching weather data.");
      console.error(error);
    }
  };

  const processWeatherData = (data) => {
    const forecast = data.forecast.forecastday;
    const locationName = data.location.name;
    const cropCondition = cropConditions[selectedCrop];
    const messages = [];

    forecast.forEach((day) => {
      if (day.day.avgtemp_c < cropCondition.minTemp || day.day.avgtemp_c > cropCondition.maxTemp) {
        messages.push(`🌡 Temperature out of range for ${selectedCrop}! (${day.day.avgtemp_c}°C)`);
      }
      if (day.day.avghumidity > cropCondition.maxHumidity) {
        messages.push(`💧 High humidity detected for ${selectedCrop}! (${day.day.avghumidity}%)`);
      }
      if (day.day.totalprecip_mm > cropCondition.rainfallThreshold) {
        messages.push(`🌧 Excessive rainfall detected for ${selectedCrop}! (${day.day.totalprecip_mm} mm)`);
      }
    });

    const sunRecommendation = cropCondition.sunReq === "full sun" ? "🌞 This crop thrives in full sunlight." : "🌤 This crop requires partial sunlight.";
    const waterRequirement = calculateWaterRequirement(cropCondition, forecast[0].day.totalprecip_mm, forecast[0].day.avgtemp_c);

    const weatherInfo = 
      `<strong>Weather Information for ${locationName}:</strong><br>
      Temperature: ${forecast[0].day.avgtemp_c}°C<br>
      Humidity: ${forecast[0].day.avghumidity}%<br>
      Wind Speed: ${forecast[0].day.maxwind_kph} km/h<br>
      Rainfall: ${forecast[0].day.totalprecip_mm} mm<br><br>
      <strong>Suggestions:</strong><br>
      ${messages.length ? messages.join("<br>") : "✅ Weather is favorable for " + selectedCrop}.<br>
      ${sunRecommendation}<br>
      <strong>Adjusted Water Requirement:</strong> ${waterRequirement} mm<br>`
    ;

    setResult(weatherInfo);
  };

  return (
    <div className="weather-container">
      <h2>🌾 Smart Farming Assistant</h2>
      <p>Enter your location:</p>
      <input
        type="text"
        value={location}
        onChange={(e) => setLocation(e.target.value)}
        placeholder="Enter location"
        className="location-input"
      /><div className="crop-selection"> 
      Select Crop:
        <label>
         
          <select value={selectedCrop} onChange={(e) => setSelectedCrop(e.target.value)}>
            {Object.keys(cropConditions).map((crop) => (
              <option key={crop} value={crop}>{crop.charAt(0).toUpperCase() + crop.slice(1)}</option>
            ))}
          </select>
        </label>
      </div>
      <button onClick={fetchWeather}>Get Weather Info</button>
      
      <div className="weather-result" dangerouslySetInnerHTML={{ __html: result }}></div>
    </div>
  );
};

export default Weather;  