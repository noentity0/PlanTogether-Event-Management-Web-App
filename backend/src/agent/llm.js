const OpenAI = require("openai");
const ApiError = require("../utils/apiError");
const { llmApiKey, llmBaseUrl, llmModel } = require("../config/env");

let client;
function getClient() {
  if (!llmApiKey || !llmModel) throw new ApiError(503, "AI assistant is not configured. Add LLM_API_KEY and LLM_MODEL on the backend.");
  if (!client) client = new OpenAI({ apiKey: llmApiKey, baseURL: llmBaseUrl || undefined, timeout: 20000, maxRetries: 1 });
  return client;
}

async function chat(messages, tools) {
  return getClient().chat.completions.create({ model: llmModel, messages, tools, tool_choice: "auto", temperature: 0.2 });
}

module.exports = { chat };
