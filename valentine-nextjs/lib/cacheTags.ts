// Tags de cache centralizadas. Uma única fonte da verdade evita o bug clássico
// de invalidar `revalidateTag('projects')` enquanto a leitura usou tag `project:slug`.
export const cacheTags = {
  project: (slug: string) => `project:${slug}`,
  projectAll: 'project:*',
  dashboardOwner: (userId: string) => `dashboard:${userId}`,
} as const
