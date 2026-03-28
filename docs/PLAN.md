# CodeBridge - GLM5 Migration Plan

## Context
The user requested to migrate the backend AI model from (`minimaxai/minimax-m2.5` or `moonshotai/kimi-k2.5`) to `z-ai/glm5` via NVIDIA's API integration to improve response speed. The integration is currently located in `src/lib/kimiApi.js` and tested via `test-proxy.mjs`.

## Objectives
1. Update `kimiApi.js` to utilize the `z-ai/glm5` model.
2. Update the API payload structure to correctly serialize the `chat_template_kwargs` via `extra_body`-like functionality (including `{enable_thinking: true, clear_thinking: false}`).
3. Adjust payload parameters: `temperature=1`, `top_p=1`, `max_tokens=16384`.
4. Make sure UI cleanly handles the model output (streaming vs non-streaming, removing any `<think>` blocks if `glm5` includes them).
5. Update `test-proxy.mjs` test script to reflect these changes.

## Phase 1: Update API Service
- **Target File**: `src/lib/kimiApi.js`
- **Actions**:
  - Update `KIMI_MODEL` constant to `"z-ai/glm5"`.
  - Add `chat_template_kwargs: { enable_thinking: true, clear_thinking: false }` to the JSON payloads in `callKimiInternal()`.
  - Adjust `max_tokens: 16384`, `temperature: 1`, `top_p: 1` in `callKimiInternal()`.
  - Refine response parsing/cleaning to ensure any `<think>` tokens from `glm5` are properly stripped in the final output buffer.

## Phase 2: Update Testing Tools
- **Target File**: `test-proxy.mjs`
- **Actions**:
  - Point to `model: "z-ai/glm5"`.
  - Set `chat_template_kwargs` properties.

## Phase 3: Verification
- Run tests and linting.
- Perform an orchestrated review across UI and functionality.
