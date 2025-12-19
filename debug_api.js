// debug_api.js
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config();

async function test() {
    console.log("--- DEBUG START ---");

    const key = process.env.GOOGLE_API_KEY || process.env.VITE_GOOGLE_API_KEY;
    console.log("API Key Present?", !!key);

    if (!key) {
        console.error("ERROR: No API Key found in process.env");
        return;
    }

    try {
        console.log("Initializing Gemini...");
        const genAI = new GoogleGenerativeAI(key);
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

        console.log("Sending test prompt...");
        const result = await model.generateContent("Say hello");
        const response = await result.response;
        const text = response.text();

        console.log("SUCCESS! Response:", text);
    } catch (error) {
        console.error("FAILURE:", error);
    }
    console.log("--- DEBUG END ---");
}

test();
