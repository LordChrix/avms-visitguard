import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import { prisma } from './prisma'
import bcrypt from 'bcryptjs'

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string },
          include: { hotel: true, insurer: true },
        })

        if (!user || user.status !== 'active') return null

        const isValid = await bcrypt.compare(credentials.password as string, user.password)
        if (!isValid) return null

        await prisma.user.update({
          where: { id: user.id },
          data: { lastLogin: new Date() },
        })

        return {
          id: String(user.id),
          email: user.email,
          name: user.name,
          role: user.role,
          portal: user.portal,
          hotelId: user.hotelId,
          insurerId: user.insurerId,
          avatar: user.avatar || user.name.split(' ').map((n: string) => n[0]).join(''),
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role
        token.portal = (user as any).portal
        token.hotelId = (user as any).hotelId
        token.insurerId = (user as any).insurerId
        token.avatar = (user as any).avatar
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.sub
        ;(session.user as any).role = token.role
        ;(session.user as any).portal = token.portal
        ;(session.user as any).hotelId = token.hotelId
        ;(session.user as any).insurerId = token.insurerId
        ;(session.user as any).avatar = token.avatar
      }
      return session
    },
  },
  pages: {
    signIn: '/login',
  },
  session: { strategy: 'jwt' },
})
