import { prisma } from "./prisma";

/**
 * Cleanup expired sessions - should be run periodically (e.g., via cron job)
 */
export async function cleanupExpiredSessions() {
    try {
        const result = await prisma.userSession.deleteMany({
            where: {
                expiresAt: {
                    lt: new Date(),
                },
            },
        });
        console.log(`Cleaned up ${result.count} expired sessions`);
        return result.count;
    } catch (error) {
        console.error("Error cleaning up expired sessions:", error);
        throw error;
    }
}

