import { type ClienteRest, consultaDoFiltro, rota } from '@lerolero/rest'
import type {
  Cliente,
  ComplianceDoCliente,
  EdicaoDoCliente,
  FiltroDeClientes,
  NovoCliente,
  NovoCompliance,
  Pagina,
  ReferenciaDoCliente,
  RespostaDaApi,
} from '@lerolero/types/v1'

export interface Clientes {
  /**
   * Cadastra um cliente da revenda. O `idExterno` (o seu id para ele) passa a valer no lugar do `cli_...` em todo método.
   *
   * @example
   * await lero.clientes.criar({ nome: 'Clínica Sorriso', idExterno: 'clinica-sorriso', documento: '12345678000190' })
   */
  criar(cliente: NovoCliente): Promise<RespostaDaApi<Cliente>>

  /** Os clientes que a chave vê, em ordem de nome, com o resumo. A busca procura no nome e no id externo. */
  listar(filtro?: FiltroDeClientes): Promise<RespostaDaApi<Pagina<Cliente>>>

  /** O cliente pelo `cli_...` ou pelo id externo, com números, checklist, limite e o mês corrente. */
  obter(cliente: ReferenciaDoCliente): Promise<RespostaDaApi<Cliente>>

  /**
   * Muda o cadastro do cliente ou liga os tiques azuis pelo painel. Só os campos enviados mudam.
   *
   * @example
   * await lero.clientes.editar('clinica-sorriso', { mostrarLeituraAoContato: true })
   */
  editar(cliente: ReferenciaDoCliente, edicao: EdicaoDoCliente): Promise<RespostaDaApi<Cliente>>

  /**
   * Como o cliente trata a saída do contato: bloquear tudo ou só marketing, os textos de confirmação e as palavras de
   * saída e de volta que valem para ele, com a principal de cada uma.
   */
  compliance(cliente: ReferenciaDoCliente): Promise<RespostaDaApi<ComplianceDoCliente>>

  /**
   * Grava a saída do cliente. Lista vazia, palavra repetida ou nas duas listas e palavra principal fora da lista voltam
   * com `EXV-0001` (422) e o `field` do campo.
   *
   * @example
   * await lero.clientes.salvarCompliance('clinica-sorriso', {
   *   saidaBloqueiaSoMarketing: false,
   *   modoDasPalavras: 'personalizado',
   *   palavrasDeSaida: ['#sair'],
   *   palavrasDeVolta: ['#voltar'],
   *   palavraPrincipalDeSaida: '#sair',
   *   palavraPrincipalDeVolta: '#voltar',
   * })
   */
  salvarCompliance(
    cliente: ReferenciaDoCliente,
    compliance: NovoCompliance,
  ): Promise<RespostaDaApi<ComplianceDoCliente>>
}

/** Os filtros que o `GET /v1/clientes` aceita; qualquer outro campo do objeto fica fora da query. */
const CHAVES_DO_FILTRO: readonly (keyof FiltroDeClientes)[] = ['busca', 'ambiente', 'pagina', 'limite']

export function criarClientes(rest: ClienteRest): Clientes {
  return {
    criar: (cliente) => rest.post('/clientes', cliente),
    listar: (filtro = {}) => rest.get('/clientes', { consulta: consultaDoFiltro(filtro, CHAVES_DO_FILTRO) }),
    obter: (cliente) => rest.get(rota`/clientes/${cliente}`),
    editar: (cliente, edicao) => rest.patch(rota`/clientes/${cliente}`, edicao),
    compliance: (cliente) => rest.get(rota`/clientes/${cliente}/compliance`),
    salvarCompliance: (cliente, compliance) => rest.put(rota`/clientes/${cliente}/compliance`, compliance),
  }
}
