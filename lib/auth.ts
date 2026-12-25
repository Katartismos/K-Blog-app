import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { bearer } from "better-auth/plugins/bearer";
import { and, eq, lt } from "drizzle-orm";
import { db } from "./db/client";
import * as schema from "./db/schema";
// ARCHIVED: Email verification sender (deferred until a Resend domain is registered)
// import { sendVerificationEmail } from "./email";

const baseURL =
  process.env.BETTER_AUTH_URL ||
  (process.env.NODE_ENV === "production"
    ? "https://k-blog-app.vercel.app"
    : "http://localhost:3000");

const trustedOrigins = Array.from(
  new Set([
    "http://localhost:3000",
    "https://k-blog-app.vercel.app",
    baseURL.replace(/\/$/, ""),
    ...(process.env.BETTER_AUTH_URL
      ? [process.env.BETTER_AUTH_URL.replace(/\/$/, "")]
      : []),
  ]),
);

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins,
  plugins: [bearer()],
  emailAndPassword: {
    enabled: true,
    // ARCHIVED: Enable alongside emailVerification once Resend domain is registered
    // requireEmailVerification: true,
  },
  // ARCHIVED: Better Auth email verification (deferred until Resend domain is registered)
  // emailVerification: {
  //   sendOnSignUp: true,
  //   sendOnSignIn: true,
  //   autoSignInAfterVerification: true,
  //   sendVerificationEmail: async ({ user, url }) => {
  //     await sendVerificationEmail({
  //       to: user.email,
  //       name: user.name,
  //       url,
  //     });
  //   },
  // },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    },
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "user",
        input: false,
      },
    },
  },
  databaseHooks: {
    session: {
      create: {
        after: async (createdSession) => {
          try {
            await db
              .delete(schema.session)
              .where(
                and(
                  eq(schema.session.userId, createdSession.userId),
                  lt(schema.session.expiresAt, new Date()),
                ),
              );
          } catch (error) {
            console.error(
              "Failed to prune expired sessions for user:",
              createdSession.userId,
              error,
            );
          }
        },
      },
    },
  },
});

export type Auth = typeof auth;
export type Session = typeof auth.$Infer.Session.session;
export type User = typeof auth.$Infer.Session.user;
