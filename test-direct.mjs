async function test() {
    try {
        const payload = {
            model: 'z-ai/glm5',
            messages: [{ role: 'user', content: 'hello' }],
            max_tokens: 100,
            temperature: 1,
            top_p: 1,
            chat_template_kwargs: { enable_thinking: false, clear_thinking: false },
            stream: true
        };
        console.log("Fetching Nvidia API directly...");
        const res = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer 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`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });
        const text = await res.text();
        console.log("Direct status:", res.status);
        console.log("Direct body:", text);
    } catch (e) { console.error("Error direct:", e); }
}
test();
