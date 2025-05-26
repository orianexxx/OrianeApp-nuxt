export const useAuth = () => {
  const app  = useNuxtApp()
  const user = useState('user', () => null as any)

  async function fetchUser() {
    try {
      user.value = await app.$fetch('/api/secure/profile')
    } catch {
      user.value = null
    }
  }

  onMounted(fetchUser)

  const login  = () => window.location.assign('/api/auth/login')
  const logout = () => window.location.assign('/api/auth/logout')

  return { user, login, logout }
}
