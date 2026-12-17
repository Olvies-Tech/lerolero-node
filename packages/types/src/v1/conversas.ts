import type { ClienteResumido, DataHora, ErroDoItem, NumeroResumido, ReferenciaDoCliente, Telefone } from './comum.js'
import type { ControleDaConversa, EstadoDoAtendimento, MotivoDoFimDoAtendimento } from './eventos.js'

/** Id público de uma conversa (`cnv_...`). */
export type IdDaConversa = `cnv_${string}`

/** Quais telefones consultar: até 200 por vez. */
export interface ConsultaDaJanela {
  telefones: readonly Telefone[]
  cliente?: ReferenciaDoCliente
  /** O número do envio, quando não é o padrão do cliente: a janela é por número. */
  numero?: string
}

/** A janela de 24 horas de um telefone: aberta, a mensagem livre pode sair; fechada, só template. */
export interface JanelaDoTelefone {
  telefone: string
  aberta: boolean
  fechaEm: DataHora | null
  horasRestantes: number
  /** Nulo quando o contato nunca escreveu. */
  conversaId: IdDaConversa | null
  /** Telefone fora do E.164 volta com `EXM-0001` e não conta como consultado. */
  erro: ErroDoItem | null
}

export interface Janelas {
  telefones: JanelaDoTelefone[]
  /** Verdadeiro quando vieram mais de 200 telefones e só os primeiros 200 foram consultados. */
  truncado: boolean
}

/** De onde o atendimento nasceu: o contato pediu, alguém da equipe abriu pelo painel ou a sua integração pediu. */
export type OrigemDoAtendimento = 'mensagem_do_contato' | 'atendente' | 'integracao'

/** Quem da equipe está com a conversa. */
export interface AtendenteDaConversa {
  id: string
  nome: string
}

/** O atendimento aberto na conversa (`GET /v1/conversas/{id}`, handoff e devolver). */
export interface AtendimentoDaConversa {
  id: string
  estado: EstadoDoAtendimento
  origem: OrigemDoAtendimento
  /** Nulo enquanto ninguém assumiu (`aguardando_humano`). */
  atendente: AtendenteDaConversa | null
  /** O motivo que a integração mandou no handoff, para o atendente ler. */
  motivo: string | null
  abertoEm: DataHora
  assumidoEm: DataHora | null
  /** Quando o atendimento se encerra sozinho, se ninguém encerrar antes. */
  expiraEm: DataHora
  encerradoEm: DataHora | null
  motivoDoEncerramento: MotivoDoFimDoAtendimento | null
}

/** A conversa (par número e contato): a janela, quem responde agora e o atendimento aberto. */
export interface Conversa {
  id: IdDaConversa
  cliente: ClienteResumido | null
  numero: NumeroResumido
  contato: {
    telefone: Telefone
    nome: string | null
  }
  janela: {
    aberta: boolean
    abertaAte: DataHora | null
  }
  /** `humano`: uma pessoa da equipe assumiu, não responda pela integração. */
  controle: ControleDaConversa
  /** Nulo quando não há atendimento aberto. */
  atendimento: AtendimentoDaConversa | null
}

/** O motivo opcional do handoff ou da devolução (até 500 caracteres): aparece para o atendente. */
export interface PassagemDaConversa {
  motivo?: string
}
