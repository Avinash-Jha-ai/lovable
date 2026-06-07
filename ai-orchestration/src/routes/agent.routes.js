import { Router } from "express";
import { getAgent } from "../agents/code.agent.js";

const agentRouter = Router();

agentRouter.post("/invoke", async (req, res) => {
    const { message, projectId, sandboxId, model } = req.body;

    res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive'
    });

    const writer = (text) => res.write(text);

    try {
        let agentInstance;
        let selectedModel = model;

        // Check if the api key is dummy or not configured
        if (selectedModel === "gemini" && (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY.includes("Dummy") || process.env.GEMINI_API_KEY === "dummy-key")) {
            console.warn("Gemini API key is dummy/missing. Falling back to Mistral.");
            selectedModel = "mistral";
        } else if (selectedModel === "mistral" && (!process.env.MISTRAL_API_KEY || process.env.MISTRAL_API_KEY.includes("Dummy") || process.env.MISTRAL_API_KEY === "dummy-key")) {
            console.warn("Mistral API key is dummy/missing. Falling back to Gemini.");
            selectedModel = "gemini";
        }

        agentInstance = getAgent(selectedModel);

        let stream;
        try {
            stream = await agentInstance.stream(
                { messages: [ { role: "user", content: message } ] },
                {
                    recursionLimit: 100,
                    configurable: { projectId, sandboxId, writer, thread_id: projectId }
                }
            );
        } catch (streamError) {
            const errStr = streamError.message || "";
            if (errStr.includes("API_KEY_INVALID") || errStr.includes("key not valid") || errStr.includes("400") || errStr.includes("401") || errStr.includes("Unauthorized")) {
                const fallbackModel = selectedModel === "gemini" ? "mistral" : "gemini";
                console.warn(`Model ${selectedModel} failed with auth/key error: ${errStr}. Retrying with fallback: ${fallbackModel}`);
                agentInstance = getAgent(fallbackModel);
                stream = await agentInstance.stream(
                    { messages: [ { role: "user", content: message } ] },
                    {
                        recursionLimit: 100,
                        configurable: { projectId, sandboxId, writer, thread_id: projectId }
                    }
                );
            } else {
                throw streamError;
            }
        }

        let lastState = null;
        for await (const state of stream) {
            lastState = state;
        }

        if (lastState?.messages?.length) {
            const msgs = lastState.messages;
            for (let i = msgs.length - 1; i >= 0; i--) {
                const m = msgs[i];
                const role = m.role ?? m._getType?.();
                if ((role === 'ai' || role === 'assistant') && !m.tool_calls?.length) {
                    const content = typeof m.content === 'string' ? m.content : JSON.stringify(m.content);
                    res.write(content + '\n');
                    break;
                }
            }
        }

        res.end();
    } catch (error) {
        console.error("Error invoking agent:", error);
        if (res.headersSent) {
            res.write("Error: " + (error.message || "Agent invocation failed") + "\n");
            res.end();
        } else {
            res.status(500).json({ error: "Failed to invoke agent" });
        }
    }
});

agentRouter.get("/history/:projectId", async (req, res) => {
    try {
        const { projectId } = req.params;
        
        // We can query using any agent since they share the MemorySaver instance
        const agentInstance = getAgent("mistral");
        const state = await agentInstance.getState({
            configurable: { thread_id: projectId }
        });

        const messages = state.values?.messages || [];
        
        const formattedMessages = messages.map(m => {
            const type = m.constructor.name || m._getType?.();
            const role = (type === 'HumanMessage' || type === 'user') ? 'user' : 'assistant';
            
            // Skip tool messages or messages with tool calls
            if (m.tool_calls && m.tool_calls.length > 0) return null;
            if (type === 'ToolMessage' || m._getType?.() === 'tool') return null;
            
            return {
                role,
                content: m.content
            };
        }).filter(Boolean);

        return res.status(200).json({
            messages: formattedMessages
        });
    } catch (err) {
        console.error("Error fetching chat history:", err);
        return res.status(500).json({ error: err.message || "Failed to fetch chat history" });
    }
});

export default agentRouter;