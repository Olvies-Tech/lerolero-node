import type { DataHora, Metadata, NumeroResumido, Telefone } from './comum.js'
import type { IdDaConversa } from './conversas.js'
import type { IdDaMensagem, StatusDaMensagem } from './mensagens.js'
import type { IdDaMidia } from './midias.js'
import type { CategoriaDoTemplate, IdDoTemplate, QualidadeDoTemplate } from './templates.js'

/** Id de uma entrega de webhook (`evt_...`): o mesmo em todas as tentativas, para ignorar repetidos. */
export type IdDaEntrega = `evt_${string}`

/** O que todo evento traz: o nome, o id da entrega e o cliente (id externo, ou o `cli_...` sem id externo). */
interface EventoBase<Nome extends string> {
  evento: Nome
  entregaId: IdDaEntrega
  cliente: string | null
}

/** O contato, com o nome do perfil do WhatsApp quando o LeroLero conhece. */
export interface ContatoDoEvento {
  telefone: Telefone
  nome: string | null
}

/** O contato só pelo telefone (mensagem que saiu pelo app ou pelo painel). */
export interface TelefoneDoContato {
  telefone: Telefone
}

/** O número em que a mensagem chegou ou saiu. Mande o `id` no campo `numero` do envio para responder pela mesma linha. */
export type NumeroDoEvento = NumeroResumido

/** Uma pessoa da equipe (atendente ou autor da mensagem pelo painel). */
export interface PessoaDoEvento {
  id: string
  nome: string | null
}

/** Quem responde a conversa agora: `automacao` (a sua integração) ou `humano` (uma pessoa pelo painel). */
export type ControleDaConversa = 'automacao' | 'humano'

/** A situação do atendimento aberto na conversa. */
export type EstadoDoAtendimento = 'aguardando_humano' | 'em_atendimento' | 'encerrado'

/** A conversa depois do evento: quem tem o controle e o atendimento aberto. Se `controle` é `humano`, não responda. */
export interface ConversaDoEvento {
  id: IdDaConversa
  controle: ControleDaConversa
  atendimento: {
    id: string
    estado: EstadoDoAtendimento
    atendente: PessoaDoEvento | null
  } | null
}

/** Por onde a mensagem saiu: pela API, pelo painel, pelo app do celular ou pelo próprio LeroLero. */
export type OrigemDaMensagem = 'api' | 'painel' | 'app' | 'sistema'

/** Por que o atendimento acabou. */
export type MotivoDoFimDoAtendimento =
  | 'devolvido'
  | 'encerrado'
  | 'devolvido_pela_integracao'
  | 'janela_fechada'
  | 'sem_atendimento'

/** De onde veio a saída ou a volta do contato. */
export type OrigemDaSaida = 'palavra' | 'botao' | 'api' | 'painel' | 'eliminacao_lgpd'

/** O status do template como sai no webhook (o nome do status em minúsculas, sem separador). */
export type StatusDoTemplateNoEvento =
  | 'rascunho'
  | 'aguardandonumero'
  | 'pendente'
  | 'aprovado'
  | 'rejeitado'
  | 'pausado'
  | 'desativado'
  | 'substituido'
  | 'removido'

/** O status do número na Meta. */
export type StatusDoNumero = 'conectando' | 'ativo' | 'restrito' | 'banido' | 'desconectado' | 'erronocadastro'

/** A mensagem foi enviada, entregue, lida ou falhou. */
export interface MensagemStatusAtualizado extends EventoBase<'message.status_updated'> {
  /** Nulo quando o número não existe mais. */
  numero: NumeroDoEvento | null
  mensagem: {
    id: IdDaMensagem
    status: StatusDaMensagem
    em: DataHora
    /** Por que falhou, com o código EX. Nulo quando não falhou. */
    erro: { codigo: string; descricao: string | null } | null
    metadata: Metadata | null
    origem: OrigemDaMensagem
    /** Quem mandou, quando saiu pelo painel. */
    autor: PessoaDoEvento | null
  }
}

/** O contato tocou num botão de resposta de um template. */
export interface RespostaDeBotaoRecebida extends EventoBase<'message.button_reply'> {
  numero: NumeroDoEvento | null
  contato: ContatoDoEvento
  resposta: {
    payload: string | null
    texto: string | null
    /** Verdadeiro quando o contato escreveu em vez de tocar e o LeroLero entendeu qual botão era. */
    interpretado: boolean
    recebidaEm: DataHora
    optOut: boolean
  }
  /** A mensagem do botão; nula quando o LeroLero não a acha mais. */
  mensagemOriginal: {
    id: IdDaMensagem
    template: string | null
    enviadaEm: DataHora | null
    metadata: Metadata | null
  } | null
  conversa: ConversaDoEvento | null
}

/** O contato escreveu para o número. */
export interface MensagemRecebida extends EventoBase<'message.received'> {
  /** Em que número o contato escreveu: responda pelo mesmo com `numero: evento.numero.id`. */
  numero: NumeroDoEvento | null
  contato: ContatoDoEvento
  mensagem: {
    id: IdDaMensagem
    tipo: string
    texto: string | null
    /** A mídia recebida: baixe com `lero.midias.baixar(midiaId)`. */
    midiaId: IdDaMidia | null
    /** A mensagem que o contato citou ou à qual reagiu. */
    respondeA: IdDaMensagem | null
    recebidaEm: DataHora
    optOut: boolean
    optIn: boolean
  }
  conversa: ConversaDoEvento | null
}

/** Alguém respondeu pelo app do WhatsApp Business no número em coexistência. */
export interface MensagemEnviadaPeloApp extends EventoBase<'message.sent_from_app'> {
  numero: NumeroDoEvento | null
  contato: TelefoneDoContato
  mensagem: {
    id: IdDaMensagem
    tipo: string
    texto: string | null
    enviadaEm: DataHora
  }
}

/** Um atendente respondeu pelas Conversas do painel. */
export interface MensagemEnviadaPeloPainel extends EventoBase<'message.sent_from_panel'> {
  numero: NumeroDoEvento | null
  contato: TelefoneDoContato
  mensagem: {
    id: IdDaMensagem
    tipo: string
    texto: string | null
    midiaId: IdDaMidia | null
    template: string | null
    enviadaEm: DataHora
  }
  autor: PessoaDoEvento | null
  conversa: ConversaDoEvento | null
}

/** A sua integração pediu uma pessoa: a conversa aguarda um atendente. */
export interface AtendimentoPedido extends EventoBase<'conversation.handoff_requested'> {
  numero: NumeroDoEvento | null
  contato: ContatoDoEvento
  motivo: string | null
  em: DataHora
  conversa: ConversaDoEvento | null
}

/** Um atendente assumiu a conversa, ou ela foi transferida. Daqui em diante, não responda. */
export interface AtendimentoAtribuido extends EventoBase<'conversation.assigned'> {
  numero: NumeroDoEvento | null
  contato: ContatoDoEvento
  origem: 'atendente' | 'transferencia'
  atendente: PessoaDoEvento | null
  /** Quem atendia antes, na transferência. */
  anterior: PessoaDoEvento | null
  em: DataHora
  conversa: ConversaDoEvento | null
}

/** O atendimento acabou e a conversa voltou para a sua integração. */
export interface AtendimentoEncerrado extends EventoBase<'conversation.handoff_ended'> {
  numero: NumeroDoEvento | null
  contato: ContatoDoEvento
  /** O id do atendimento que acabou. */
  atendimento: string | null
  motivo: MotivoDoFimDoAtendimento
  texto: string | null
  atendente: PessoaDoEvento | null
  em: DataHora
  conversa: ConversaDoEvento | null
}

/** Muitas falhas de envio em pouco tempo num número. */
export interface PicoDeFalhas extends EventoBase<'message.failure_spike'> {
  numero: NumeroDoEvento
  falhas: number
  enviadas: number
  periodo: { de: DataHora; ate: DataHora }
  codigoMaisComum: string | null
}

/** O template mudou de status, de categoria ou de qualidade. */
export interface TemplateAtualizado extends EventoBase<'template.updated'> {
  template: { id: IdDoTemplate; nome: string; idioma: string }
  motivo: string
  statusAnterior: StatusDoTemplateNoEvento | null
  status: StatusDoTemplateNoEvento
  categoriaAnterior: CategoriaDoTemplate | null
  categoria: CategoriaDoTemplate
  qualidade: QualidadeDoTemplate | null
  motivoDaMeta: string | null
}

/** A qualidade do número mudou na Meta, com o limite diário de conversas. */
export interface QualidadeDoNumeroAtualizada extends EventoBase<'number.quality_updated'> {
  numero: NumeroDoEvento | null
  qualidade: QualidadeDoTemplate
  limiteDiario: number | null
}

/** O número foi conectado, desconectado ou teve a coexistência alterada. */
export interface StatusDoNumeroAtualizado extends EventoBase<'number.status'> {
  numero: NumeroDoEvento | null
  status: StatusDoNumero
  coexistencia: 'desconectada' | null
  motivo: string | null
}

/** A Meta decidiu sobre o nome de exibição do número. */
export interface NomeDoNumeroAtualizado extends EventoBase<'number.name_status'> {
  numero: NumeroDoEvento
  nome: string
  status: string
  motivo: string | null
}

/** A Meta recusou a cobrança de um envio do cliente. */
export interface ProblemaDePagamento extends EventoBase<'account.payment_issue'> {
  /** O número da mensagem recusada; nulo sem mensagem. */
  numero: NumeroDoEvento | null
  codigo: string
  mensagemId: IdDaMensagem | null
  em: DataHora
}

/** O contato saiu da lista do cliente. */
export interface ContatoSaiu extends EventoBase<'contact.opted_out'> {
  /** O número da mensagem com que o contato saiu; nulo quando a saída não veio de uma mensagem. */
  numero: NumeroDoEvento | null
  contato: ContatoDoEvento
  origem: OrigemDaSaida
  motivo: string | null
  em: DataHora
  mensagemId: IdDaMensagem | null
}

/** O contato voltou a receber do cliente. */
export interface ContatoVoltou extends EventoBase<'contact.opted_in'> {
  numero: NumeroDoEvento | null
  contato: ContatoDoEvento
  origem: OrigemDaSaida
  em: DataHora
  /** A mensagem com que o contato voltou; nula quando a volta não veio de uma mensagem. */
  mensagemId: IdDaMensagem | null
}

/** O uso chegou ao aviso do limite de mensagens (ex.: 80%). */
export interface AvisoDeLimite extends EventoBase<'limit.warning'> {
  alvo: string
  /** `marketing` no limite só de marketing; nulo no limite principal. */
  categoria: string | null
  /** O limite é de quantidade de mensagens ou de custo em reais. */
  tipo: 'quantidade' | 'custo'
  percentual: number
  consumido: number
  limite: number
}

/** O limite de mensagens acabou: novos envios devolvem erro até subir o limite. */
export interface LimiteAtingido extends EventoBase<'limit.reached'> {
  alvo: string
  categoria: string | null
  tipo: 'quantidade' | 'custo'
  consumido: number
  limite: number
}

/**
 * Todo evento que o LeroLero entrega aos webhooks. Use o campo `evento` no `switch` e o TypeScript estreita o tipo.
 *
 * @example
 * switch (evento.evento) {
 *   case 'message.status_updated':
 *     console.log(evento.mensagem.status)
 *     break
 *   case 'message.button_reply':
 *     console.log(evento.resposta.payload)
 *     break
 * }
 */
export type EventoDoWebhook =
  | MensagemStatusAtualizado
  | RespostaDeBotaoRecebida
  | MensagemRecebida
  | MensagemEnviadaPeloApp
  | MensagemEnviadaPeloPainel
  | AtendimentoPedido
  | AtendimentoAtribuido
  | AtendimentoEncerrado
  | PicoDeFalhas
  | TemplateAtualizado
  | QualidadeDoNumeroAtualizada
  | StatusDoNumeroAtualizado
  | NomeDoNumeroAtualizado
  | ProblemaDePagamento
  | ContatoSaiu
  | ContatoVoltou
  | AvisoDeLimite
  | LimiteAtingido

/** Os nomes do catálogo de eventos, no padrão `recurso.acontecimento`. */
export type NomeDoEvento = EventoDoWebhook['evento']
