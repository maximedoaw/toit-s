import { auth } from "./auth";

declare module "better-auth" {
    interface User {
        role: "ADMIN" | "AGENT" | "CITIZEN";
        onboardingCompleted: boolean;
    }
    interface Session {
        user: User;
    }
}
