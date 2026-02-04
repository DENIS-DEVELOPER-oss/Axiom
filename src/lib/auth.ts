import { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { prisma } from "@/lib/prisma"

async function verifyPassword(plain: string, hashed: string): Promise<boolean> {
  try {
    const bcrypt = await import("bcryptjs")
    const compare = bcrypt.default?.compare || bcrypt.compare
    return await compare(plain, hashed)
  } catch {
    return false
  }
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        try {
          const user = await prisma.user.findUnique({
            where: { email: credentials.email },
            include: {
              memberships: {
                include: { organization: true },
              },
            },
          })

          if (!user || !user.hashedPassword) {
            return null
          }

          const isCorrectPassword = await verifyPassword(
            credentials.password,
            user.hashedPassword
          )

          if (!isCorrectPassword) {
            return null
          }

          const membership = user.memberships[0]

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            image: user.image,
            role: membership?.role || "CLIENTE",
            organizationId: membership?.organizationId || "",
            organizationName: membership?.organization?.name || "",
          }
        } catch {
          return null
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = (user as any).role
        token.organizationId = (user as any).organizationId
        token.organizationName = (user as any).organizationName
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id as string
        (session.user as any).role = token.role as string
        (session.user as any).organizationId = token.organizationId as string
        (session.user as any).organizationName = token.organizationName as string
      }
      return session
    },
  },
  pages: {
    signIn: "/auth/signin",
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
}
