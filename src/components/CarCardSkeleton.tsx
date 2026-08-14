import { motion } from 'framer-motion'

export function CarCardSkeleton() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="group relative flex cursor-pointer flex-col overflow-hidden rounded-xl bg-white p-4 shadow-[0_2px_12px_rgba(0,0,0,0.04)] transition-all duration-300"
    >
      <div className="relative mb-5 aspect-[4/3] w-full overflow-hidden rounded-lg bg-gray-100">
        <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/40 to-transparent" />
      </div>

      <div className="flex flex-col flex-1">
        <div className="flex items-center justify-between">
          <div className="h-5 w-1/3 rounded bg-gray-200"></div>
          <div className="h-5 w-1/4 rounded bg-gray-200"></div>
        </div>

        <div className="mt-2 h-4 w-1/2 rounded bg-gray-100"></div>

        <div className="mt-auto pt-5 flex items-center justify-between">
          <div className="h-4 w-1/4 rounded bg-gray-100"></div>
          <div className="h-6 w-1/4 rounded-full bg-gray-200"></div>
        </div>
      </div>
    </motion.div>
  )
}
