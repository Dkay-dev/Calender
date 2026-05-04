import axios from 'axios'

const authApi = axios.create({
  baseURL: 'http://localhost:8080/api/auth',
  headers: { 'Content-Type': 'application/json' },
})

const authService = {
  register: (name, email, password) => authApi.post('/register', { name, email, password }),
  login: (email, password) => authApi.post('/login', { email, password }),
}

export default authService
