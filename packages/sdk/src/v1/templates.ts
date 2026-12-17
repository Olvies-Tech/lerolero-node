import { type ClienteRest, consultaDoFiltro, rota } from '@lerolero/rest'
import type {
  AdicaoDeClientesAoTemplate,
  FiltroDeTemplates,
  IdDoTemplate,
  NovoTemplate,
  OpcoesDaCriacaoDoTemplate,
  Pagina,
  RespostaDaApi,
  Template,
  TemplateDetalhado,
  TemplatesCriados,
} from '@lerolero/types/v1'

export interface Templates {
  /**
   * Cria o template e manda para aprovação. Com `lero_test_` a aprovação é simulada em cerca de 5 segundos; com
   * `lero_live_` vai para a Meta. O que o revisor bloqueia volta como erro com o campo; o que ele avisa vem em `avisos`.
   *
   * @example
   * await lero.templates.criar({
   *   nome: 'confirmacao_agendamento',
   *   categoria: 'utility',
   *   idioma: 'pt_BR',
   *   corpo: 'Olá {{nome}}, confirma o horário de {{hora}}?',
   *   exemplos: { nome: 'Ana', hora: '14h' },
   * })
   */
  criar(template: NovoTemplate, opcoes?: OpcoesDaCriacaoDoTemplate): Promise<RespostaDaApi<TemplatesCriados>>

  /** Os templates, os atualizados por último primeiro, com filtro por cliente, status, categoria e parte do nome. */
  listar(filtro?: FiltroDeTemplates): Promise<RespostaDaApi<Pagina<Template>>>

  /** O template com o status em cada cliente, as versões e se dá para editar agora. */
  obter(id: IdDoTemplate): Promise<RespostaDaApi<TemplateDetalhado>>

  /**
   * Leva o template a mais clientes da revenda. Template de um cliente só vira modelo da conta (`mdl_`, em `modelo`)
   * com o mesmo nome e conteúdo, sem ir de novo para a Meta. Cada cliente novo recebe a cópia no ambiente do template
   * (simulado continua simulado). Cliente que já tem template com o mesmo nome e idioma volta em `recusados` com
   * `EXTP-0007`; se nenhum puder receber, nada muda e volta o erro. Conta direta volta `EXA-0005` (403).
   *
   * @example
   * const { dados } = await lero.templates.adicionarClientes('tpl_3k9m2x7q1w8e5r4t6y0u2i8o', {
   *   clientes: ['clinica-sorriso', 'cli_7h2k9m4p1q8w3e5r6t0y2u4i'],
   *   incluirNovos: true,
   * })
   * console.log(dados?.templates.length, dados?.recusados)
   */
  adicionarClientes(id: IdDoTemplate, adicao: AdicaoDeClientesAoTemplate): Promise<RespostaDaApi<TemplatesCriados>>
}

/** Os filtros que o `GET /v1/templates` aceita; qualquer outro campo do objeto fica fora da query. */
const CHAVES_DO_FILTRO: readonly (keyof FiltroDeTemplates)[] = [
  'cliente',
  'status',
  'categoria',
  'nome',
  'pagina',
  'limite',
]

export function criarTemplates(rest: ClienteRest): Templates {
  return {
    criar: (template, opcoes = {}) => rest.post('/templates', template, { consulta: { rascunho: opcoes.rascunho } }),
    listar: (filtro = {}) => rest.get('/templates', { consulta: consultaDoFiltro(filtro, CHAVES_DO_FILTRO) }),
    obter: (id) => rest.get(rota`/templates/${id}`),
    adicionarClientes: (id, adicao) => rest.post(rota`/templates/${id}/clientes`, adicao),
  }
}
