import { z } from 'zod'
import { createTool } from '../../utils/tool.js'
import GroupService from '../Services/GroupService.js'

export default createTool({
    name: 'listar_grupos',
    description:
        'Lista todos os grupos de treino cadastrados no TreinoSquad (id, nome, modalidade e descrição), com filtro opcional por modalidade. ' +
        'Use quando perguntarem quais grupos existem, quantos grupos estão cadastrados ou o catálogo completo. ' +
        'NÃO use para busca textual com erro de digitação (use buscar_grupos) nem para mensagens do chat (use ultimas_mensagens_da_sala). ' +
        'Só leitura: não cria nem altera grupos.',
    input: {
        modalidade: z.string().trim().optional().describe('Filtro opcional por modalidade (ex.: "Corrida", "Musculação").')
    },
    handle: async ({ modalidade }) => {
        const groups = await GroupService.listAllRaw()
        if (!modalidade) {
            return groups
        }
        const needle = modalidade.toLowerCase()
        return groups.filter((g) => g.modality.toLowerCase().includes(needle))
    }
})
