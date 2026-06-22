const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

async function testKey() {
    const key = process.env.GOOGLE_API_KEY || process.env.VITE_GOOGLE_API_KEY;
    console.log("Testing API Key:", key ? key.substring(0, 5) + "..." : "Not Found");

    if (!key) {
        console.error("No API key found in environment variables.");
        return;
    }

    const genAI = new GoogleGenerativeAI(key);
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    try {
        const prompt = "Explain how AI works in one sentence.";
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        console.log("Success! API Response:", text);
    } catch (error) {
        console.error("API Error:", error.message);
        if (error.response) {
            console.error("Error Details:", JSON.stringify(error.response, null, 2));
        }
    }
}

testKey();
