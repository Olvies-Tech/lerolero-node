import { type ClienteRest, rota } from '@lerolero/rest'
import type {
  ConsultaDaJanela,
  Conversa,
  IdDaConversa,
  Janelas,
  PassagemDaConversa,
  RespostaDaApi,
} from '@lerolero/types/v1'

export interface Conversas {
  /**
   * Diz se a janela de 24 horas está aberta para cada telefone (até 200 por vez), para decidir entre mensagem livre e
   * template antes de enviar. A janela conta da última mensagem do contato e é por número.
   *
   * @example
   * const { dados } = await lero.conversas.janela({ telefones: ['+5511993185520'] })
   * const aberta = dados?.telefones[0]?.aberta ?? false
   */
  janela(consulta: ConsultaDaJanela): Promise<RespostaDaApi<Janelas>>

  /**
   * A conversa com a janela, quem responde agora (`controle`) e o atendimento aberto. Com `controle` `humano`, uma
   * pessoa da equipe assumiu: não responda pela integração. O id (`cnv_...`) vem no `message.received` e na janela.
   * Conversa de outro cliente ou fora do escopo da chave volta `EXCV-0001` (404).
   *
   * @example
   * const conversa = await lero.conversas.obter('cnv_8k2m4x9q7w3e5r1t6y2u8i4o')
   * if (conversa.sucesso && conversa.dados.controle === 'humano') return
   */
  obter(id: IdDaConversa): Promise<RespostaDaApi<Conversa>>

  /**
   * Pede uma pessoa da equipe para a conversa: abre o atendimento em `aguardando_humano` e avisa os atendentes no
   * painel. Se já há um aberto, devolve o mesmo, sem abrir outro. O motivo (opcional, até 500 caracteres) aparece para
   * o atendente. Número no modo Só a equipe volta `EXCV-0004` (409).
   *
   * @example
   * await lero.conversas.handoff('cnv_8k2m4x9q7w3e5r1t6y2u8i4o', { motivo: 'Cliente quer negociar o boleto vencido.' })
   */
  handoff(id: IdDaConversa, passagem?: PassagemDaConversa): Promise<RespostaDaApi<Conversa>>

  /**
   * Devolve a conversa para a automação: encerra o atendimento aberto (`devolvido_pela_integracao`) e o controle volta
   * para `automacao`. Sem atendimento aberto volta `EXCV-0003` (409).
   *
   * @example
   * await lero.conversas.devolver('cnv_8k2m4x9q7w3e5r1t6y2u8i4o', { motivo: 'Boleto renegociado.' })
   */
  devolver(id: IdDaConversa, passagem?: PassagemDaConversa): Promise<RespostaDaApi<Conversa>>
}

export function criarConversas(rest: ClienteRest): Conversas {
  return {
    janela: (consulta) => rest.post('/conversas/janela', consulta),
    obter: (id) => rest.get(rota`/conversas/${id}`),
    handoff: (id, passagem = {}) => rest.post(rota`/conversas/${id}/handoff`, passagem),
    devolver: (id, passagem = {}) => rest.post(rota`/conversas/${id}/devolver`, passagem),
  }
}
