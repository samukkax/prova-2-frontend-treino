import { z } from 'zod'
import { createTool } from '../../utils/tool.js'
import ElasticService from '../Services/ElasticService.js'

export default createTool({
    name: 'buscar_grupos',
    description:
        'Busca grupos de treino no Elasticsearch por palavra-chave, modalidade ou descrição, com tolerância a erros de digitação. ' +
        'Use quando perguntarem se existe grupo de algum esporte ou tema (ex.: "tem grupo de corrida?", "busca treino de força"). ' +
        'NÃO use para listar todos os grupos sem filtro (use listar_grupos) nem para ler conversas (use ultimas_mensagens_da_sala). ' +
        'Só leitura: retorna lista JSON de grupos com id, name, modality e description.',
    input: {
        termo: z.string().trim().min(1).describe('Palavra ou trecho para buscar (ex.: "corrida", "musculação").'),
        limite: z.number().int().min(1).max(20).default(10).describe('Máximo de grupos retornados (1 a 20).')
    },
    handle: async ({ termo, limite }) => {
        const result = await ElasticService.searchGroups(termo, 1, limite)
        return result.data
    }
})
