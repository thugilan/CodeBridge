const fetch = require('node-fetch'); // actually, just use global fetch in Node 18+
async function test() {
    try {
        const payload = {
            model: 'z-ai/glm5',
            messages: [{ role: 'user', content: 'hello' }],
            max_tokens: 100,
            temperature: 1,
            top_p: 1,
            chat_template_kwargs: { enable_thinking: true, clear_thinking: false },
            stream: false
        };
        const res = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': 'Bearer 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',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });
        const text = await res.text();
        console.log("Status:", res.status);
        console.log("Body:", text);
    } catch (e) { console.error(e); }
}
test();
