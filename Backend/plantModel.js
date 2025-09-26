import mongoose from "mongoose";

const pestSchema = new mongoose.Schema({
    plant_name: { type: String},
    disease: { type: String, required: true },
    scientific_name: { type: String, required: true },
    symptoms: { type: [String], required: true },  // Array of symptoms
    pesticides: { type: [String], required: true },  // Array of pesticides
    natural_treatment: {
      urea_preparation: { type: String, required: true },  // String for urea preparation
      other_methods: { type: [String], required: true }  // Array of other methods
    },
    preventive_measures: { type: [String], required: true },  // Array of preventive measures
    recommended_crop_rotation: { type: [String] } // Array of recommended crop 
  });
  
  // Create a model based on the schema
  export const Pest = mongoose.model('Pest', pestSchema);