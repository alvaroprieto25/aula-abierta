import { z } from 'zod'

export const slugSchema = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Debe estar en minúsculas, sin acentos y separado por guiones')

export const cycleSchema = z
  .object({
    nombre: z.string().min(1),
    siglas: z.string().min(2).max(12),
    familia: z.string().min(1).optional(),
    descripcion: z.string().min(1).optional(),
    orden: z.number().int().nonnegative().default(100),
    cursos: z
      .array(
        z
          .object({
            numero: z.number().int().positive(),
            nombre: z.string().min(1).optional(),
            asignaturas: z.array(slugSchema),
          })
          .strict(),
      )
      .min(1),
  })
  .strict()

export const subjectSchema = z
  .object({
    nombre: z.string().min(1),
    codigo: z.string().min(1).optional(),
    descripcion: z.string().min(1).optional(),
    horas: z.number().positive().optional(),
    resultados: z.array(z.string().min(1)).optional(),
  })
  .strict()

export const topicMetaSchema = z
  .object({
    title: z.string().min(1),
    description: z.string().min(1).optional(),
    duracion: z.string().min(1).optional(),
    resultados: z.array(z.string().min(1)).optional(),
    tags: z.array(z.string().min(1)).optional(),
    slug: slugSchema.optional(),
    draft: z.boolean().default(false),
  })
  .strict()

export type CycleMeta = z.infer<typeof cycleSchema>
export type SubjectMeta = z.infer<typeof subjectSchema>
export type TopicMeta = z.infer<typeof topicMetaSchema>
