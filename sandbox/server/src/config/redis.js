import Redis from 'ioredis';
import { deletePod } from '../kubernetes/pod.js';
import { deleteService } from '../kubernetes/service.js';

const redis = new Redis(process.env.REDIS_URL);

const subscriber = new Redis(process.env.REDIS_URL);

export async function createSandboxKey(sandboxId, userId) {
    await redis.set(`sandbox:${sandboxId}`, JSON.stringify({
        status: 'active',
        userId: userId
    }), "EX", 60 * 20) // Key expires in 20 minutes;
}

export async function getSandboxKey(sandboxId) {
    const data = await redis.get(`sandbox:${sandboxId}`);
    if (!data) return null;
    try {
        return JSON.parse(data);
    } catch (e) {
        return null;
    }
}

export async function deleteSandboxKey(sandboxId) {
    await redis.del(`sandbox:${sandboxId}`);
}

subscriber.config('SET', 'notify-keyspace-events', 'Ex');

subscriber.subscribe('__keyevent@0__:expired')

subscriber.on('message', async (channel, key) => {
    console.log(`Key expired: ${key}`);

    /**
     *  sandbox:019e4104-020b-764e-b366-74ee0429d36a
     */
    const sandboxId = key.split(':')[ 1 ];

    // Delete the associated Kubernetes resources
    try {
        await deletePod(sandboxId);
    } catch (err) {
        console.error(`Failed to delete pod on expiry for sandbox ${sandboxId}:`, err);
    }
    try {
        await deleteService(sandboxId);
    } catch (err) {
        console.error(`Failed to delete service on expiry for sandbox ${sandboxId}:`, err);
    }
})

export default { subscriber }