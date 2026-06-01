import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import axios from 'axios'

const PREPROUTE_LOGO = '/preproute lofo.png'

const loginSchema = z.object({
  userId: z.string().min(1, 'User ID is required'),
  password: z.string().min(1, 'Password is required'),
})

type LoginForm = z.infer<typeof loginSchema>

export function LoginPage() {
  const navigate = useNavigate()
  const login = useAuthStore((s) => s.login)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const [apiError, setApiError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  })

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard', { replace: true })
  }, [isAuthenticated, navigate])

  const onSubmit = async (data: LoginForm) => {
    setApiError('')
    try {
      await login(data.userId, data.password)
      navigate('/dashboard')
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setApiError(
          err.response?.data?.message ??
            'Invalid credentials. Please try again.',
        )
      } else {
        setApiError('Login failed. Please try again.')
      }
    }
  }

  const inputClass = (hasError: boolean) =>
    `h-11 w-full rounded-md border bg-white px-3.5 text-sm text-[#334155] outline-none transition placeholder:text-[#9ca3af] focus:border-[#5a8dee] focus:ring-1 focus:ring-[#5a8dee] ${
      hasError ? 'border-red-400' : 'border-[#d1d5db]'
    }`

  return (
    <div className="flex h-screen w-full overflow-hidden">
      {/* Left — 50% width, full height, illustration */}
      <div className="hidden h-full w-1/2 items-center justify-center bg-[#f8fafc] lg:flex">
        <img
          src="/login-illustration.png"
          alt=""
          aria-hidden
          className="max-h-[90vh] w-full max-w-[820px] select-none px-10"
          draggable={false}
        />
      </div>

      {/* Right — 50% width, full height, login form */}
      <div className="flex h-full w-full flex-col bg-white lg:w-1/2 lg:border-l lg:border-[#e5e7eb]">
        {/* Mobile: illustration strip */}
        <div className="flex shrink-0 items-center justify-center bg-[#f8fafc] py-8 lg:hidden">
          <img
            src="/login-illustration.png"
            alt=""
            aria-hidden
            className="h-36 w-auto max-w-[280px]"
          />
        </div>

        <div className="flex flex-1 items-center justify-center px-8 py-10 sm:px-12">
          <div className="w-full max-w-[400px]">
            <img
              src={PREPROUTE_LOGO}
              alt="PrepRoute"
              className="h-8 w-auto"
              draggable={false}
            />

            <h1 className="mt-8 text-2xl font-bold text-[#1f2937]">Login</h1>
            <p className="mt-2 text-sm text-[#6b7280]">
              Use your company provided Login credentials
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-8">
              <div className="space-y-5">
                <div>
                  <label
                    htmlFor="userId"
                    className="mb-2 block text-sm font-semibold text-[#374151]"
                  >
                    User ID
                  </label>
                  <input
                    id="userId"
                    type="text"
                    placeholder="Enter User ID"
                    className={inputClass(!!errors.userId)}
                    {...register('userId')}
                  />
                  {errors.userId && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.userId.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-semibold text-[#374151]"
                  >
                    Password
                  </label>
                  <input
                    id="password"
                    type="password"
                    placeholder="Enter Password"
                    className={inputClass(!!errors.password)}
                    {...register('password')}
                  />
                  {errors.password && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.password.message}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  className="text-sm font-medium text-[#5a8dee] hover:underline"
                >
                  Forgot password?
                </button>

                {apiError && (
                  <div className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-600">
                    {apiError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex h-11 w-full items-center justify-center rounded-md bg-[#5a8dee] text-sm font-semibold text-white transition hover:bg-[#4a7de8] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  ) : (
                    'Login'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
