import 'next-auth'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      email: string
      name: string
      role: string
      portal: string
      hotelId: number | null
      insurerId: number | null
      avatar: string
    }
  }

  interface User {
    role: string
    portal: string
    hotelId: number | null
    insurerId: number | null
    avatar: string
  }
}

declare module '@auth/core/jwt' {
  interface JWT {
    role: string
    portal: string
    hotelId: number | null
    insurerId: number | null
    avatar: string
  }
}
