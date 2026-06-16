import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";

const prisma = new PrismaClient();

export const authOptions: NextAuthOptions = {
    adapter: PrismaAdapter(prisma),
    providers: [
        CredentialsProvider({
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    return null;
                }

                const user = await prisma.user.findUnique({
                    where: { email: credentials.email },
                });

                if (!user) {
                    return null;
                }

                const isValid = await bcrypt.compare(credentials.password, user.password);

                if (!isValid) {
                    return null;
                }

                // Invalidate all existing sessions for this user (single session per user)
                await prisma.userSession.deleteMany({
                    where: { userId: user.id },
                });

                // Increment token version to invalidate all existing JWTs
                await prisma.user.update({
                    where: { id: user.id },
                    data: { tokenVersion: { increment: 1 } },
                });

                return {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                    region: user.region,
                };
            },
        }),
    ],
    session: {
        strategy: "jwt",
        maxAge: 30 * 24 * 60 * 60, // 30 days
        updateAge: 24 * 60 * 60, // 24 hours
    },
    jwt: {
        maxAge: 30 * 24 * 60 * 60, // 30 days
    },
    callbacks: {
        async jwt({ token, user, trigger }) {
            if (user) {
                // Fetch fresh user data including tokenVersion
                const dbUser = await prisma.user.findUnique({
                    where: { id: user.id },
                    select: { tokenVersion: true },
                });

                token.role = user.role;
                token.region = user.region;
                token.id = user.id;
                token.tokenVersion = dbUser?.tokenVersion || 0;
                token.sessionId = randomBytes(32).toString("hex");

                // Create session record
                const expiresAt = new Date();
                expiresAt.setDate(expiresAt.getDate() + 30); // 30 days

                await prisma.userSession.create({
                    data: {
                        userId: user.id,
                        token: token.sessionId as string,
                        expiresAt,
                    },
                });
            } else if (trigger === "update") {
                // Refresh token version on update
                const dbUser = await prisma.user.findUnique({
                    where: { id: token.id as string },
                    select: { tokenVersion: true },
                });
                if (dbUser) {
                    token.tokenVersion = dbUser.tokenVersion;
                }
            }

            // Verify token version matches user's current version
            if (token.id && token.tokenVersion !== undefined) {
                try {
                    const dbUser = await prisma.user.findUnique({
                        where: { id: token.id as string },
                        select: { tokenVersion: true },
                    });

                    if (dbUser && token.tokenVersion !== dbUser.tokenVersion) {
                        // Token version mismatch - session invalidated by new login
                        // Delete the session record
                        if (token.sessionId) {
                            await prisma.userSession.deleteMany({
                                where: { token: token.sessionId as string },
                            });
                        }
                        // Return a token that will fail session validation
                        return { ...token, invalid: true };
                    }
                } catch (error) {
                    console.error("Error verifying token version:", error);
                }
            }

            return token;
        },
        async session({ session, token }) {
            // Check if token was invalidated
            if ((token as any).invalid) {
                return null as any;
            }

            if (session?.user) {
                session.user.role = token.role;
                session.user.region = token.region;
                session.user.id = token.id;
            }
            return session;
        },
    },
    events: {
        async signOut({ token }) {
            // Delete session record on logout
            if (token?.sessionId) {
                try {
                    await prisma.userSession.deleteMany({
                        where: { token: token.sessionId as string },
                    });
                } catch (error) {
                    console.error("Error deleting session on logout:", error);
                }
            }
        },
    },
    pages: {
        signIn: "/login",
    },
    secret: process.env.NEXTAUTH_SECRET,
};
