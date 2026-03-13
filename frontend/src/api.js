import axios from "axios"

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000"

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000
})

// Add token to requests if available
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

api.interceptors.response.use(
  response => response,
  error => {
    console.error("API Error:", error)
    return Promise.reject(error)
  }
)

export const sendMessage = async (message) => {
  try {
    if (!message || message.trim() === "") {
      throw new Error("Message cannot be empty")
    }

    const response = await api.post("/ai/chat", { message })
    return response.data
  } catch (error) {
    console.error("Send message error:", error)
    throw error
  }
}