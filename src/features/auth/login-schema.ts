import { z } from 'zod'

import { LoginBody } from '@/api/generated/zod/auth/auth.zod'

const MAX_CREDENTIAL = 128

/** Schema gerado pelo Orval, com as mensagens em português. */
export const loginFormSchema = LoginBody.extend({
  username: z
    .string()
    .trim()
    .min(1, 'Informe o usuário.')
    .max(MAX_CREDENTIAL, 'Usuário longo demais.'),
  password: z
    .string()
    .min(1, 'Informe a senha.')
    .max(MAX_CREDENTIAL, 'Senha longa demais.'),
})

export type LoginFormValues = z.infer<typeof loginFormSchema>
