import axios from 'axios';
import { tool } from "@langchain/core/tools";
import * as z from "zod";


// Base URL helper — points to the per-sandbox Kubernetes service
const agentUrl = (sandboxId, projectId) => {
    const id = sandboxId || projectId;
    return `http://sandbox-service-${id}.default.svc.cluster.local:3000`;
};


export const listFiles = tool(
    async ({ }, config) => {
        const writer = config.configurable?.writer ?? (() => {});
        const sandboxId = config.configurable.sandboxId;
        const projectId = config.configurable.projectId;

        writer("Listing files in project directory...\n");

        try {
            const response = await axios.get(`${agentUrl(sandboxId, projectId)}/list-files`);
            // Agent returns { message: string, files: string[] }
            const files = response.data?.files ?? [];
            writer("Files listed successfully. Files: " + files.join(", ") + "\n");
            return JSON.stringify(files);
        } catch (err) {
            const msg = `Error listing files: ${err.response?.data?.message || err.message}`;
            writer(msg + "\n");
            return msg;
        }
    },
    {
        name: "list_files",
        description: "List all the files in the project directory. Returns an array of absolute file paths like '/src/App.jsx'. Use this first to understand what files exist.",
        schema: z.object({})
    }
)

export const readFiles = tool(
    async ({ files = [] }, config) => {
        const writer = config.configurable?.writer ?? (() => {});
        const sandboxId = config.configurable.sandboxId;
        const projectId = config.configurable.projectId;

        writer("Reading files: " + files.join(", ") + "\n");

        try {
            const response = await axios.get(
                `${agentUrl(sandboxId, projectId)}/read-files?files=${files.join(",")}`
            );
            // Agent now returns a flat map: { "/src/App.jsx": "content", ... }
            writer("Files read successfully.\n");
            return JSON.stringify(response.data);
        } catch (err) {
            const msg = `Error reading files: ${err.response?.data?.message || err.message}`;
            writer(msg + "\n");
            return msg;
        }
    },
    {
        name: "read_files",
        description: "Read the contents of specified files. Returns a flat JSON map of { filePath: fileContent }. Only read files that exist (use list_files first).",
        schema: z.object({
            files: z.array(z.string()).describe("Array of absolute file paths to read, e.g. ['/src/App.jsx', '/src/index.css']")
        })
    }
)

export const updateFiles = tool(
    async ({ files }, config) => {
        const writer = config.configurable?.writer ?? (() => {});
        const sandboxId = config.configurable.sandboxId;
        const projectId = config.configurable.projectId;

        writer("Updating files: " + files.map(f => f.file).join(", ") + "\n");

        try {
            const response = await axios.patch(`${agentUrl(sandboxId, projectId)}/update-files`, {
                updates: files
            });
            writer("Files updated successfully.\n");
            return JSON.stringify(response.data.results ?? response.data);
        } catch (err) {
            const msg = `Error updating files: ${err.response?.data?.message || err.message}`;
            writer(msg + "\n");
            return msg;
        }
    },
    {
        name: "update_files",
        description: "Update or create files in the sandbox workspace. Each entry needs a 'file' (absolute path like '/src/App.jsx') and 'content' (the complete new file content as a string). Always write the full file content — do not write partial diffs.",
        schema: z.object({
            files: z.array(z.object({
                file: z.string().describe("Absolute path of the file to write, e.g. '/src/App.jsx'"),
                content: z.string().describe("Complete new file content as a string")
            })).describe("Array of file updates to apply")
        })
    }
)
