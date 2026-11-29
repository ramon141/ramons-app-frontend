import { Home } from 'lucide-react'
import { motion } from 'motion/react'

import { useDocumentTitle } from '@/hooks/use-document-title'
import { LoginForm } from '@/features/auth/login-form'
import { item, stagger, useMotion } from '@/lib/motion'

export default function LoginPage() {
  const { variants } = useMotion()
  useDocumentTitle('Entrar')

  return (
    <main className="flex min-h-dvh flex-col bg-background">
      <header className="bg-gradient-soft px-page pt-[max(3rem,env(safe-area-inset-top))] pb-12 text-center">
        <motion.div
          variants={variants(stagger)}
          initial="hidden"
          animate="visible"
          className="flex flex-col items-center gap-3"
        >
          <motion.div
            variants={variants(item)}
            className="flex size-16 items-center justify-center rounded-2xl bg-gradient-primary text-primary-foreground shadow-md"
          >
            <Home className="size-8" aria-hidden />
          </motion.div>
          <motion.h1
            variants={variants(item)}
            className="text-xl font-semibold tracking-tight"
          >
            Ramon&apos;s App
          </motion.h1>
          <motion.p
            variants={variants(item)}
            className="text-sm text-muted-foreground"
          >
            Saiba onde está cada coisa.
          </motion.p>
        </motion.div>
      </header>

      <motion.section
        variants={variants(item)}
        initial="hidden"
        animate="visible"
        className="mx-auto -mt-6 w-full max-w-sm flex-1 rounded-t-2xl bg-background px-page pt-8 pb-[max(2rem,env(safe-area-inset-bottom))]"
      >
        <LoginForm />
      </motion.section>
    </main>
  )
}
