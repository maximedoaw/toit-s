import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./prisma";

export const auth = betterAuth({
    database: prismaAdapter(prisma, {
        provider: "postgresql",
    }),
    socialProviders: {
        google: {
            clientId: process.env.GOOGLE_CLIENT_ID as string,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
        },
        github: {
            clientId: process.env.GITHUB_CLIENT_ID as string,
            clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
        }
    },
    user: {
        additionalFields: {
            role: {
                type: "string",
                defaultValue: "CITIZEN",
            },
            onboardingCompleted: {
                type: "boolean",
                defaultValue: false,
            }
        },
    },
    databaseHooks: {
        user: {
            create: {
                after: async (user) => {
                    const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL;
                    if (user.email === adminEmail) {
                        await prisma.user.update({
                            where: { id: user.id },
                            data: { 
                                role: "ADMIN",
                                onboardingCompleted: true
                            },
                        });
                    }
                },
            },
        },
    },
});