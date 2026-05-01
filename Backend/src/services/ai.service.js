const { GoogleGenAI } = require("@google/genai")
const { z } = require("zod")

const API_KEYS = [
    process.env.GOOGLE_GEN_AI_KEY_1,
    process.env.GOOGLE_GEN_AI_KEY_2,
    process.env.GOOGLE_GEN_AI_KEY_3,
].filter(Boolean)

let currentKeyIndex = 0
function getNextClient() {
    const key = API_KEYS[currentKeyIndex]
    currentKeyIndex = (currentKeyIndex + 1) % API_KEYS.length
    return new GoogleGenAI({ apiKey: key })
}

// Define the schema manually in Gemini's native format
// instead of using zodToJsonSchema (which Gemini often misreads)
const interviewReportGeminiSchema = {
    type: "OBJECT",
    properties: {
        title: {
            type: "STRING",
            description: "The title of the job for which the interview report is generated"
        },
        matchScore: {
            type: "NUMBER",
            description: "A score between 0 and 100 indicating how well the candidate matches the job"
        },
        technicalQuestions: {
            type: "ARRAY",
            description: "Technical questions that can be asked in the interview",
            items: {
                type: "OBJECT",
                properties: {
                    question: { type: "STRING", description: "The technical question" },
                    intention: { type: "STRING", description: "Why the interviewer asks this" },
                    answer: { type: "STRING", description: "How to answer, what points to cover" }
                },
                required: ["question", "intention", "answer"]
            }
        },
        behavioralQuestions: {
            type: "ARRAY",
            description: "Behavioral questions that can be asked in the interview",
            items: {
                type: "OBJECT",
                properties: {
                    question: { type: "STRING", description: "The behavioral question" },
                    intention: { type: "STRING", description: "Why the interviewer asks this" },
                    answer: { type: "STRING", description: "How to answer, what points to cover" }
                },
                required: ["question", "intention", "answer"]
            }
        },
        skillGaps: {
            type: "ARRAY",
            description: "Skills the candidate is lacking",
            items: {
                type: "OBJECT",
                properties: {
                    skill: { type: "STRING", description: "The missing skill" },
                    severity: {
                        type: "STRING",
                        enum: ["low", "medium", "high"],
                        description: "How critical this gap is"
                    }
                },
                required: ["skill", "severity"]
            }
        },
        preparationPlan: {
            type: "ARRAY",
            description: "Day-wise preparation plan for the candidate",
            items: {
                type: "OBJECT",
                properties: {
                    day: { type: "NUMBER", description: "Day number starting from 1" },
                    focus: { type: "STRING", description: "Main topic for this day" },
                    tasks: {
                        type: "ARRAY",
                        description: "Tasks to complete on this day",
                        items: { type: "STRING" }
                    }
                },
                required: ["day", "focus", "tasks"]
            }
        }
    },
    required: ["title", "matchScore", "technicalQuestions", "behavioralQuestions", "skillGaps", "preparationPlan"]
}

async function generateInterviewReport({ resume, selfDescription, jobDescription }) {
    const prompt = `You are an expert interview coach. Generate a structured interview report strictly following the provided JSON schema.

Resume: ${resume}

Self Description: ${selfDescription}

Job Description: ${jobDescription}

IMPORTANT: Your response must contain ONLY these fields: title, matchScore, technicalQuestions, behavioralQuestions, skillGaps, preparationPlan. Do not add any other fields.`

    let lastError
    for (let attempt = 0; attempt < API_KEYS.length; attempt++) {
        const ai = getNextClient()
        try {
            const response = await ai.models.generateContent({
                model: "gemini-3-flash-preview",
                contents: prompt,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: interviewReportGeminiSchema,
                }
            })

            const parsed=JSON.parse(response.text)
            return parsed

        } catch (err) {
            if (err.status === 429) {
                console.warn(`Key ${attempt + 1} rate limited, trying next...`)
                lastError = err
                continue
            }
            throw err
        }
    }

    throw new Error(`All API keys rate limited. Try again later.`)
}

module.exports = generateInterviewReport