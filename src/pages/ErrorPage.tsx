import { AlertCircle, Lock, ShieldAlert, FileQuestion, Clock, Server, WifiOff } from 'lucide-react'
import type { Page } from '@/App'
import { Navbar, Footer } from '@/components/Chrome'

interface Props {
  code?: number
  go: (p: Page) => void
  savedCount?: number
}

const ERROR_CONFIGS: Record<
  number,
  {
    title: string
    subtitle: string
    description: string
    icon: typeof AlertCircle
    color: string
  }
> = {
  400: {
    title: '400 Bad Request',
    subtitle: 'Invalid Request',
    description: 'The browser sent a request that our server could not understand or process.',
    icon: AlertCircle,
    color: 'text-[#D92D20]',
  },
  401: {
    title: '401 Unauthorized',
    subtitle: 'Sign In Required',
    description: 'You need to be authenticated as showroom staff to view this protected page.',
    icon: Lock,
    color: 'text-[#2B54E5]',
  },
  403: {
    title: '403 Forbidden',
    subtitle: 'Access Denied',
    description: 'You do not have permission to view or modify this resource.',
    icon: ShieldAlert,
    color: 'text-[#D92D20]',
  },
  404: {
    title: '404 Not Found',
    subtitle: 'Page Not Found',
    description: 'The page or vehicle dossier you are looking for does not exist or has been moved.',
    icon: FileQuestion,
    color: 'text-[#98A2B3]',
  },
  408: {
    title: '408 Request Timeout',
    subtitle: 'Connection Timed Out',
    description: 'The server waited too long for your request to finish. Please check your connection.',
    icon: Clock,
    color: 'text-[#8A6D1A]',
  },
  500: {
    title: '500 Server Error',
    subtitle: 'Internal System Issue',
    description: 'Something went wrong on our end. Our technical team has been notified.',
    icon: Server,
    color: 'text-[#D92D20]',
  },
  502: {
    title: '502 Bad Gateway',
    subtitle: 'Service Disrupted',
    description: 'We received an invalid response from our upstream server. Please try again shortly.',
    icon: WifiOff,
    color: 'text-[#8A6D1A]',
  },
  503: {
    title: '503 Service Unavailable',
    subtitle: 'Maintenance Underway',
    description: 'Our showroom servers are temporarily down for maintenance or heavy traffic.',
    icon: Server,
    color: 'text-[#8A6D1A]',
  },
  504: {
    title: '504 Gateway Timeout',
    subtitle: 'Upstream Timeout',
    description: 'An upstream server failed to send a response in time.',
    icon: Clock,
    color: 'text-[#8A6D1A]',
  },
}

export function ErrorPage({ code = 404, go, savedCount = 0 }: Props) {
  const cfg = ERROR_CONFIGS[code] || ERROR_CONFIGS[404]
  const Icon = cfg.icon

  return (
    <div className="flex min-h-screen flex-col bg-[#11151B]">
      <Navbar go={go} variant="shell" savedCount={savedCount} current="home" />

      <main className="flex flex-1 items-center justify-center px-4 py-16 md:px-8">
        <div className="card-in w-full max-w-[540px] rounded-2xl border border-[#E6E8EC] bg-white p-8 text-center shadow-lg md:p-12">
          <div className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F5F6F8] ${cfg.color}`}>
            <Icon className="h-8 w-8" strokeWidth={1.75} />
          </div>

          <p className="micro-label mt-6 text-[#98A2B3]">{cfg.subtitle}</p>
          <h1 className="font-display mt-2 text-3xl font-semibold text-[#0E1420] md:text-4xl">
            {cfg.title}
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-[#667085]">
            {cfg.description}
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              onClick={() => go({ name: 'inventory' })}
              className="rounded-md bg-[#0E1420] px-6 py-3 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#2B54E5]"
            >
              Browse Inventory
            </button>
            <button
              onClick={() => go({ name: 'home' })}
              className="rounded-md border border-[#E2E5EA] px-6 py-3 text-sm font-medium text-[#667085] transition-colors duration-200 hover:border-[#0E1420] hover:text-[#0E1420]"
            >
              Return to Home
            </button>
          </div>
        </div>
      </main>

      <Footer go={go} />
    </div>
  )
}
