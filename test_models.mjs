import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from 'dotenv';
dotenv.config();

const key = process.env.GOOGLE_API_KEY || process.env.VITE_GOOGLE_API_KEY;
console.log("Testing with key ending in:", key ? key.slice(-4) : "NONE");

const genAI = new GoogleGenerativeAI(key);

const models = ["gemini-1.5-flash", "gemini-1.5-flash-001", "gemini-pro-vision", "gemini-1.5-pro", "gemini-pro"];

async function test() {
    for (const m of models) {
        process.stdout.write(`Testing ${m}... `);
        try {
            const model = genAI.getGenerativeModel({ model: m });
            const result = await model.generateContent("Hello");
            const response = await result.response;
            console.log(`PASS`);
            process.exit(0);
        } catch (error) {
            console.log(`FAIL - ${error.message.slice(0, 150)}`);
        }
    }
}

test();
