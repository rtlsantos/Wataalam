import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import LoadingSpinner from '../components/LoadingSpinner'

export default function AuthCallback() {
  const { session, loading } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!loading) {
      navigate(session ? '/dashboard' : '/login', { replace: true })
    }
  }, [loading, session, navigate])

  return <LoadingSpinner label="Finishing sign in…" />
}
