import { Router } from "express";
import { createPod, deletePod, getActiveSandboxes } from '../kubernetes/pod.js';
import { createService, deleteService } from '../kubernetes/service.js';
import { createSandboxKey, deleteSandboxKey, getSandboxKey } from '../config/redis.js';
import { v7 as uuid } from "uuid"
import { authMiddleware } from "../middlewares/auth.middleware.js";
import Project from "../models/project.model.js";



const router = Router();


router.post('/project', authMiddleware, async (req, res) => {
    try {
        const { title } = req.body;
        if (!title?.trim()) {
            return res.status(400).json({ error: 'Project title is required' });
        }

        const newProject = new Project({
            user: req.user.id,
            title: title.trim()
        });

        await newProject.save();

        return res.status(201).json({
            message: 'Project created successfully',
            project: newProject
        });
    } catch (err) {
        console.error('Create project error:', err);
        return res.status(500).json({ error: err.message || 'Failed to create project' });
    }
})

router.get("/project", authMiddleware, async (req, res) => {
    try {
        const projects = await Project.find({ user: req.user.id }).sort({ createdAt: -1 });
        const activeSandboxes = await getActiveSandboxes();

        const projectsWithSandbox = projects.map(project => {
            const projectObj = project.toObject();
            if (activeSandboxes[project._id.toString()]) {
                projectObj.sandbox = activeSandboxes[project._id.toString()];
            } else {
                projectObj.sandbox = null;
            }
            return projectObj;
        });

        return res.status(200).json({
            message: 'Projects retrieved successfully',
            projects: projectsWithSandbox
        });
    } catch (err) {
        console.error('Get projects error:', err);
        return res.status(500).json({ error: err.message || 'Failed to fetch projects' });
    }
})

router.delete("/project/:id", authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const project = await Project.findOneAndDelete({ _id: id, user: req.user.id });

        if (!project) {
            return res.status(404).json({ error: 'Project not found or access denied' });
        }

        return res.status(200).json({ message: 'Project deleted successfully' });
    } catch (err) {
        console.error('Delete project error:', err);
        return res.status(500).json({ error: err.message || 'Failed to delete project' });
    }
})

router.post("/start", authMiddleware, async (req, res) => {
    try {
        const projectId = req.body.projectId;

        // Verify that the project belongs to the authenticated user
        const project = await Project.findOne({ _id: projectId, user: req.user.id });

        if (!project) {
            return res.status(404).json({ error: 'Project not found or access denied' });
        }

        // Check if there is an active sandbox for this project
        const activeSandboxes = await getActiveSandboxes();
        const existing = activeSandboxes[projectId];

        if (existing && existing.status !== 'Terminating') {
            // Refresh Redis TTL to keep it active
            await createSandboxKey(existing.sandboxId, req.user.id);
            return res.status(200).json({
                message: 'Reconnected to existing sandbox environment',
                sandboxId: existing.sandboxId,
                previewUrl: `http://${existing.sandboxId}.preview.localhost`
            });
        }

        const sandboxId = uuid();

        await Promise.all([
            createPod(sandboxId, projectId),
            createService(sandboxId),
            createSandboxKey(sandboxId, req.user.id)
        ]);

        return res.status(201).json({
            message: 'Sandbox environment created successfully',
            sandboxId,
            previewUrl: `http://${sandboxId}.preview.localhost`
        })
    } catch (err) {
        console.error('Start sandbox error:', err);
        return res.status(500).json({ error: err.message || 'Failed to start sandbox' });
    }
})

router.delete("/pod/:sandboxId", authMiddleware, async (req, res) => {
    try {
        const { sandboxId } = req.params;

        // Fetch the metadata from Redis to check ownership
        const metadata = await getSandboxKey(sandboxId);
        
        // If metadata exists, verify ownership
        if (metadata && metadata.userId !== req.user.id) {
            return res.status(403).json({ error: 'Access denied: You do not own this sandbox environment' });
        }

        // Perform clean up
        await Promise.all([
            deletePod(sandboxId).catch(err => console.warn(`K8s pod delete warn for ${sandboxId}:`, err.message)),
            deleteService(sandboxId).catch(err => console.warn(`K8s service delete warn for ${sandboxId}:`, err.message)),
            deleteSandboxKey(sandboxId).catch(err => console.warn(`Redis key delete warn for ${sandboxId}:`, err.message))
        ]);

        return res.status(200).json({
            message: 'Sandbox environment deleted successfully',
            sandboxId
        });
    } catch (err) {
        console.error('Delete pod error:', err);
        return res.status(500).json({ error: err.message || 'Failed to delete sandbox environment' });
    }
});


export default router;