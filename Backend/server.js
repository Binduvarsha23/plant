import http from 'http'
import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose';


const pestSchema = new mongoose.Schema({
    plant_name: { type: String},
    disease: { type: String, required: true },
    scientific_name: { type: String, required: true },
    symptoms: { type: [String]},  // Array of symptoms
    pesticides: { type: [String] },  // Array of pesticides
    natural_treatment: {
      description: { type: String, required: true },  // String for urea preparation
      methods: { type: [String] }  // Array of other methods
    },
    preventive_measures: { type: [String]},  // Array of preventive measures
    recommended_crop_rotation: { type: [String] } // Array of recommended crop 
  });
  const Pest = mongoose.model('Pest', pestSchema);
  
const app = express();
const server = http.createServer(app);

app.use(cors())
app.use(express.json())

app.post('/get-details-of-disease', async (req, res) => {
    try {
        const { disease } = req.body;
        console.log(disease);  // The disease sent from the frontend
        if (!disease) {
            return res.status(400).json({ error: 'Disease is required' });
        }

        const bundle = await Pest.findOne({disease});
        console.log(await Pest.find());  // Find the disease in the database
        if (!bundle) {
            console.log(bundle);
            return res.status(200).json({ error: 'Disease not found in the database' });
        }

        return res.status(200).json({ success: true, bundle });  // Return the disease details
    } catch (error) {
        console.log(error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});


server.listen(5000 , () => {
    
    mongoose.connect('mongodb+srv://chandu:Bindu%40varsha939@chandukanakamedala.bo27pqr.mongodb.net/?retryWrites=true&w=majority&appName=ChanduKanakamedala/Pesticides').then(() => {
    console.log("DB connected");    
})
.catch(() => { console.log("Failed to connect")})
    console.log('Server is running at 5000');
})

