const testProxy = async () => {
    try {
        const response = await fetch("http://localhost:5173/api/nvidia/v1/chat/completions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer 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`,
                "Accept": "application/json"
            },
            body: JSON.stringify({
                model: "z-ai/glm5",
                messages: [
                    {
                        role: "user", content: `You are CodeBridge AI, an expert programming language tutor embedded inside a bilingual code learning platform. Your job is to help users who already know one programming language learn another by drawing direct parallels between the two.

You have four modes:

1. CONVERT mode
Input: code in language A, source language, target language
Output: equivalent code in language B, preserving logic exactly. Add inline comments explaining what changed and why. Return only code, no prose outside comments.

2. EXPLAIN mode...
3. LESSON mode
Output: a JSON object with title, explanation, sourceExample, targetExample, keyDifferences (array), quiz (array of question objects with question, options, correctIndex). Return only valid JSON.

LESSON\nConcept: Variables\nSource language: Python\nTarget language: Java\nDifficulty: beginner` }
                ],
                max_tokens: 16384,
                temperature: 1.00,
                top_p: 1.00,
                stream: false,
                chat_template_kwargs: { enable_thinking: true, clear_thinking: false }
            })
        });

        console.log("Status:", response.status);
        console.log("StatusText:", response.statusText);

        const text = await response.text();
        console.log("Response Body:", text);
    } catch (err) {
        console.error("Fetch Error:", err);
    }
};

testProxy();
