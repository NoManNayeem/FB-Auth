import NextAuth from 'next-auth'
import authConfig from '@/auth.config'

console.log('=== NEXTAUTH ROUTE LOADING ===');
console.log('Auth config loaded:', !!authConfig);

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const handler = NextAuth(authConfig)
export { handler as GET, handler as POST }

