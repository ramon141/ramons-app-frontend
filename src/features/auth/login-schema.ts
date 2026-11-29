import { z } from 'zod'

import { LoginBody } from '@/api/generated/zod/auth/auth.zod'

/** Schema gerado pelo Orval, com as mensagens em português. */
export const loginFormSchema = LoginBody.extend({
  username: z.string().trim().min(1, 'Informe o usuário.'),
  password: z.string().min(1, 'Informe a senha.'),
})

export type LoginFormValues = z.infer<typeof loginFormSchema>
