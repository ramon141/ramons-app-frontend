import {
  useGetNode,
  useGetNodeChildren,
  useGetRootPlace,
} from '@/api/generated'

/** Raiz "Casa" (só o dado de sucesso). */
export function useRootPlace() {
  return useGetRootPlace({
    query: {
      select: (response) =>
        response.status === 200 ? response.data : undefined,
    },
  })
}

/** Detalhe de um lugar ou item (com `path`). `id` inválido não dispara a requisição. */
export function useNodeDetail(id: number) {
  return useGetNode(id, {
    query: {
      enabled: Number.isInteger(id) && id > 0,
      select: (response) =>
        response.status === 200 ? response.data : undefined,
    },
  })
}

/** Conteúdo direto do lugar, já ordenado pela API (lugares antes, A–Z). */
export function usePlaceChildren(id: number) {
  return useGetNodeChildren(id, undefined, {
    query: {
      enabled: Number.isInteger(id) && id > 0,
      select: (response) =>
        response.status === 200 ? response.data : undefined,
    },
  })
}
