const KIMI_BASE_URL = "/api/nvidia/v1";
const KIMI_MODEL = "z-ai/glm5";

// Core prompts
const PROMPT_CONVERT = "You are a code translator. Convert this code to [LANG]. Return ONLY the RAW equivalent code. No backticks, no markdown, no prose, no comments. Return absolutely nothing but the code. DO NOT say 'converted code', 'here is the code', or any other confirmation phrase.";
const PROMPT_EXPLAIN = "You are a code analyzer. Compare these two snippets and return a JSON array of mappings: {sourceElement, targetElement, explanation}. JSON only.";

const API_KEY = import.meta.env.VITE_KIMI_API_KEY || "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";

function cleanAiResponse(text) {
    if (!text) return "";

    // 1. Remove <think>...</think> or <thought>...</thought> tags and everything between them
    let cleaned = text.replace(/<(think|thought)>[\s\S]*?<\/(think|thought)>/gi, '');

    // Also remove orphaned start tags if the AI didn't close them properly
    cleaned = cleaned.replace(/<(think|thought)>[\s\S]*/gi, '');

    // 2. Remove markdown code blocks
    cleaned = cleaned.replace(/```[a-z]*\n?/gi, '').replace(/```/g, '');

    return cleaned.trim();
}

/**
 * Extracts the first JSON object or array from a string
 */
function extractJson(text) {
    const cleaned = cleanAiResponse(text);
    try {
        // Try direct parse first
        return JSON.parse(cleaned);
    } catch (e) {
        // If that fails, try to find the first '{' or '[' and last '}' or ']'
        const firstBrace = cleaned.search(/\{|\[/);
        const lastBrace = cleaned.lastIndexOf(cleaned.match(/\{/) ? '}' : ']');

        if (firstBrace !== -1 && lastBrace !== -1) {
            try {
                const jsonPart = cleaned.substring(firstBrace, lastBrace + 1);
                return JSON.parse(jsonPart);
            } catch (innerE) {
                throw e; // Throw original error if extraction also fails
            }
        }
        throw e;
    }
}

async function callKimiInternal(userMessage, stream = false) {
    const payload = {
        model: KIMI_MODEL,
        messages: [{ role: "user", content: userMessage }],
        max_tokens: 16384,
        temperature: 1.0,
        top_p: 1.0,
        stream: stream,
        chat_template_kwargs: { enable_thinking: stream, clear_thinking: false }
    };

    const response = await fetch(`${KIMI_BASE_URL}/chat/completions`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${API_KEY}`,
            "Accept": stream ? "text/event-stream" : "application/json"
        },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        const error = await response.text();
        console.error("[AI Error]", response.status, error);
        throw new Error(`AI API Error: ${response.status}`);
    }

    return response;
}

export async function convertCode(code, sourceLang, targetLang) {
    const prompt = PROMPT_CONVERT.replace("[LANG]", targetLang);
    const message = `${prompt}\n\nCode to convert:\n${code}`;

    const response = await callKimiInternal(message, false);
    const data = await response.json();
    return cleanAiResponse(data.choices[0].message.content);
}

export async function* convertCodeStreaming(code, sourceLang, targetLang) {
    const prompt = PROMPT_CONVERT.replace("[LANG]", targetLang);
    const message = `${prompt}\n\nCode to convert:\n${code}`;

    const response = await callKimiInternal(message, true);
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let accumulated = '';

    while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
            if (line.startsWith('data: ') && line !== 'data: [DONE]') {
                try {
                    const data = JSON.parse(line.slice(6));
                    const content = data.choices[0]?.delta?.content;
                    if (content) {
                        accumulated += content;

                        // Process the accumulated buffer to remove <think> blocks
                        // We check for the closing tag to safely remove the whole block
                        let tagMatch;
                        while ((tagMatch = accumulated.match(/<(think|thought)>[\s\S]*?<\/(think|thought)>/i)) !== null) {
                            accumulated = accumulated.slice(0, tagMatch.index) + accumulated.slice(tagMatch.index + tagMatch[0].length);
                        }

                        // If we see an opening tag but no closing tag yet, we don't yield the "thinking" part
                        let openTagIndex = accumulated.search(/<(think|thought)/i);

                        if (openTagIndex !== -1) {
                            // Yield everything before the tag
                            const beforeTag = accumulated.slice(0, openTagIndex);
                            if (beforeTag) {
                                yield beforeTag.replace(/```[a-z]*\n?/gi, '').replace(/```/g, '');
                                accumulated = accumulated.slice(openTagIndex);
                            }
                            // Keep the rest in buffer until closing tag appears
                        } else {
                            // No open tag, yield everything and clear buffer
                            yield accumulated.replace(/```[a-z]*\n?/gi, '').replace(/```/g, '');
                            accumulated = '';
                        }
                    }
                } catch (e) {
                    // Ignore JSON parse error on partial stream chunks
                }
            }
        }
    }
}

export async function explainCode(sourceCode, targetCode, sourceLang, targetLang) {
    const message = `${PROMPT_EXPLAIN}\n\nSource (${sourceLang}):\n${sourceCode}\n\nTarget (${targetLang}):\n${targetCode}`;
    const response = await callKimiInternal(message, false);
    const data = await response.json();
    const content = data.choices[0].message.content;

    try {
        return extractJson(content);
    } catch (e) {
        console.error("[AI] Failed to parse JSON", e, content);
        return [];
    }
}

export async function generateLesson(concept, sourceLang, targetLang, difficulty = "beginner") {
    const message = `You are a tutor. Create a coding lesson for '${concept}' moving from ${sourceLang} to ${targetLang}. Level: ${difficulty}. Return a JSON object with: {title, explanation, sourceExample, targetExample, keyDifferences (array), quiz (array of 3 objects with question, options, correctIndex)}. Return ONLY JSON.`;
    const response = await callKimiInternal(message, false);
    const data = await response.json();
    const content = data.choices[0].message.content;

    try {
        return extractJson(content);
    } catch (e) {
        console.error("[Learn] Failed to parse lesson JSON", e, content);
        throw new Error("Failed to generate lesson content. Please try again.");
    }
}

export async function suggestProblems(recentConcepts) {
    const message = `Suggest 3 coding problems for these concepts: ${recentConcepts.join(", ")}. Return a JSON array of objects: {title, concept, difficulty, leetcodeSlug}. Return ONLY JSON.`;
    const response = await callKimiInternal(message, false);
    const data = await response.json();
    const content = data.choices[0].message.content;

    try {
        return extractJson(content);
    } catch (e) {
        console.error("[Suggest] Failed to parse suggestions JSON", e, content);
        return [];
    }
}
