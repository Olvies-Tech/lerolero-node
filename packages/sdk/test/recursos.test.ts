import { describe, expect, it } from 'vitest'
import { CHAVE_DE_TESTE, apiSimulada, erro, sucesso } from '../../../test/apoio/apiSimulada.js'
import { Erros, LeroLero, ehErro } from '../src/v1/index.js'

type Cliente = ReturnType<typeof LeroLero>

interface Caso {
  nome: string
  chamar: (lero: Cliente) => Promise<unknown>
  esperado: { metodo: string; caminho: string; corpo?: unknown }
}

const CASOS: Caso[] = [
  {
    nome: 'midias.obter',
    chamar: (lero) => lero.midias.obter('med_1'),
    esperado: { metodo: 'GET', caminho: '/v1/media/med_1' },
  },
  {
    nome: 'templates.criar como rascunho',
    chamar: (lero) =>
      lero.templates.criar(
        {
          nome: 'boas_vindas',
          categoria: 'utility',
          idioma: 'pt_BR',
          corpo: 'Olá {{nome}}',
          exemplos: { nome: 'Ana' },
        },
        { rascunho: true },
      ),
    esperado: {
      metodo: 'POST',
      caminho: '/v1/templates?rascunho=true',
      corpo: {
        nome: 'boas_vindas',
        categoria: 'utility',
        idioma: 'pt_BR',
        corpo: 'Olá {{nome}}',
        exemplos: { nome: 'Ana' },
      },
    },
  },
  {
    nome: 'templates.listar com filtro',
    chamar: (lero) => lero.templates.listar({ status: 'aprovado', cliente: 'clinica-sorriso', limite: 20 }),
    esperado: { metodo: 'GET', caminho: '/v1/templates?cliente=clinica-sorriso&status=aprovado&limite=20' },
  },
  {
    nome: 'templates.obter',
    chamar: (lero) => lero.templates.obter('tpl_1'),
    esperado: { metodo: 'GET', caminho: '/v1/templates/tpl_1' },
  },
  {
    nome: 'conversas.janela',
    chamar: (lero) => lero.conversas.janela({ telefones: ['+5511993185520'], cliente: 'clinica-sorriso' }),
    esperado: {
      metodo: 'POST',
      caminho: '/v1/conversas/janela',
      corpo: { telefones: ['+5511993185520'], cliente: 'clinica-sorriso' },
    },
  },
  {
    nome: 'conversas.obter',
    chamar: (lero) => lero.conversas.obter('cnv_1'),
    esperado: { metodo: 'GET', caminho: '/v1/conversas/cnv_1' },
  },
  {
    nome: 'conversas.handoff com o motivo',
    chamar: (lero) => lero.conversas.handoff('cnv_1', { motivo: 'Cliente quer negociar o boleto.' }),
    esperado: {
      metodo: 'POST',
      caminho: '/v1/conversas/cnv_1/handoff',
      corpo: { motivo: 'Cliente quer negociar o boleto.' },
    },
  },
  {
    nome: 'conversas.handoff sem motivo manda o corpo vazio',
    chamar: (lero) => lero.conversas.handoff('cnv_1'),
    esperado: { metodo: 'POST', caminho: '/v1/conversas/cnv_1/handoff', corpo: {} },
  },
  {
    nome: 'conversas.devolver',
    chamar: (lero) => lero.conversas.devolver('cnv_1', { motivo: 'Boleto renegociado.' }),
    esperado: { metodo: 'POST', caminho: '/v1/conversas/cnv_1/devolver', corpo: { motivo: 'Boleto renegociado.' } },
  },
  {
    nome: 'templates.adicionarClientes',
    chamar: (lero) => lero.templates.adicionarClientes('tpl_1', { clientes: ['clinica-sorriso'], incluirNovos: true }),
    esperado: {
      metodo: 'POST',
      caminho: '/v1/templates/tpl_1/clientes',
      corpo: { clientes: ['clinica-sorriso'], incluirNovos: true },
    },
  },
  {
    nome: 'optOuts.adicionar',
    chamar: (lero) => lero.optOuts.adicionar({ telefone: '+5511984213307', motivo: 'Pediu por e-mail' }),
    esperado: {
      metodo: 'POST',
      caminho: '/v1/opt-outs',
      corpo: { telefone: '+5511984213307', motivo: 'Pediu por e-mail' },
    },
  },
  {
    nome: 'optOuts.remover com o + escapado',
    chamar: (lero) => lero.optOuts.remover('+5511984213307', { cliente: 'clinica-sorriso' }),
    esperado: { metodo: 'DELETE', caminho: '/v1/opt-outs/%2B5511984213307?cliente=clinica-sorriso' },
  },
  {
    nome: 'clientes.criar',
    chamar: (lero) => lero.clientes.criar({ nome: 'Clínica Sorriso', idExterno: 'clinica-sorriso' }),
    esperado: {
      metodo: 'POST',
      caminho: '/v1/clientes',
      corpo: { nome: 'Clínica Sorriso', idExterno: 'clinica-sorriso' },
    },
  },
  {
    nome: 'clientes.listar',
    chamar: (lero) => lero.clientes.listar({ busca: 'sorriso', pagina: 0 }),
    esperado: { metodo: 'GET', caminho: '/v1/clientes?busca=sorriso&pagina=0' },
  },
  {
    nome: 'clientes.obter pelo id externo',
    chamar: (lero) => lero.clientes.obter('clinica-sorriso'),
    esperado: { metodo: 'GET', caminho: '/v1/clientes/clinica-sorriso' },
  },
  {
    nome: 'clientes.compliance',
    chamar: (lero) => lero.clientes.compliance('clinica-sorriso'),
    esperado: { metodo: 'GET', caminho: '/v1/clientes/clinica-sorriso/compliance' },
  },
  {
    nome: 'clientes.salvarCompliance',
    chamar: (lero) =>
      lero.clientes.salvarCompliance('clinica-sorriso', {
        saidaBloqueiaSoMarketing: false,
        modoDasPalavras: 'personalizado',
        palavrasDeSaida: ['#sair'],
        palavrasDeVolta: ['#voltar'],
        palavraPrincipalDeSaida: '#sair',
        palavraPrincipalDeVolta: '#voltar',
      }),
    esperado: {
      metodo: 'PUT',
      caminho: '/v1/clientes/clinica-sorriso/compliance',
      corpo: {
        saidaBloqueiaSoMarketing: false,
        modoDasPalavras: 'personalizado',
        palavrasDeSaida: ['#sair'],
        palavrasDeVolta: ['#voltar'],
        palavraPrincipalDeSaida: '#sair',
        palavraPrincipalDeVolta: '#voltar',
      },
    },
  },
  {
    nome: 'clientes.editar',
    chamar: (lero) => lero.clientes.editar('clinica-sorriso', { mostrarLeituraAoContato: true }),
    esperado: { metodo: 'PATCH', caminho: '/v1/clientes/clinica-sorriso', corpo: { mostrarLeituraAoContato: true } },
  },
  {
    nome: 'webhooks.criar',
    chamar: (lero) => lero.webhooks.criar({ url: 'https://exemplo.com.br/lero', eventos: ['message.status_updated'] }),
    esperado: {
      metodo: 'POST',
      caminho: '/v1/webhooks',
      corpo: { url: 'https://exemplo.com.br/lero', eventos: ['message.status_updated'] },
    },
  },
  {
    nome: 'webhooks.listar',
    chamar: (lero) => lero.webhooks.listar(),
    esperado: { metodo: 'GET', caminho: '/v1/webhooks' },
  },
  {
    nome: 'webhooks.remover',
    chamar: (lero) => lero.webhooks.remover('whk_1'),
    esperado: { metodo: 'DELETE', caminho: '/v1/webhooks/whk_1' },
  },
  {
    nome: 'rest.get numa rota fora dos módulos (GET /v1/contatos)',
    chamar: (lero) => lero.rest.get('/contatos', { consulta: { limite: 5 } }),
    esperado: { metodo: 'GET', caminho: '/v1/contatos?limite=5' },
  },
]

describe('cada método chama a rota certa da API', () => {
  it.each(CASOS)('$nome', async ({ chamar, esperado }) => {
    const api = apiSimulada({ status: 200, corpo: sucesso({}) })

    const resultado = await chamar(LeroLero({ chave: CHAVE_DE_TESTE, efeitos: api.efeitos }))

    const chamada = api.chamadas[0]
    expect(resultado).toMatchObject({ sucesso: true })
    expect(`${chamada?.metodo} ${chamada?.url.pathname}${chamada?.url.search}`).toBe(
      `${esperado.metodo} ${esperado.caminho}`,
    )
    if (esperado.corpo !== undefined) expect(JSON.parse(String(chamada?.corpo))).toEqual(esperado.corpo)
  })
})

describe('midias.subir', () => {
  it('manda o arquivo em multipart no campo arquivo, com o nome e o tipo', async () => {
    const api = apiSimulada({ status: 201, corpo: sucesso({ id: 'med_1' }) })
    const lero = LeroLero({ chave: CHAVE_DE_TESTE, efeitos: api.efeitos })

    await lero.midias.subir({
      conteudo: new TextEncoder().encode('%PDF-1.4'),
      nome: 'boleto.pdf',
      tipo: 'application/pdf',
    })

    const formulario = api.chamadas[0]?.corpo
    if (!(formulario instanceof FormData)) throw new Error('o corpo deveria ser FormData')
    const arquivo = formulario.get('arquivo')
    if (!(arquivo instanceof Blob)) throw new Error('o campo arquivo deveria ser um arquivo')
    expect(api.chamadas[0]?.cabecalhos.get('content-type')).toBeNull()
    expect(arquivo.type).toBe('application/pdf')
    expect(await arquivo.text()).toBe('%PDF-1.4')
  })
})

describe('midias.baixar', () => {
  const pdf = new TextEncoder().encode('%PDF-1.4 exame')

  it('baixa os bytes da rota do arquivo, com o tipo e o nome do Content-Disposition', async () => {
    const api = apiSimulada({
      status: 200,
      bruto: pdf,
      cabecalhos: {
        'content-type': 'application/pdf',
        'content-disposition': "attachment; filename=exame.pdf; filename*=UTF-8''exame-de-sangue%20%C3%A1.pdf",
      },
    })
    const lero = LeroLero({ chave: CHAVE_DE_TESTE, efeitos: api.efeitos })

    const arquivo = await lero.midias.baixar('med_1')

    expect(api.chamadas[0]?.metodo).toBe('GET')
    expect(api.chamadas[0]?.url.pathname).toBe('/v1/media/med_1/arquivo')
    expect(api.chamadas[0]?.cabecalhos.get('accept')).toBe('*/*')
    if (!arquivo.sucesso) throw new Error('deveria baixar')
    expect(new TextDecoder().decode(arquivo.dados.conteudo)).toBe('%PDF-1.4 exame')
    expect(arquivo.dados).toMatchObject({
      tipo: 'application/pdf',
      nome: 'exame-de-sangue á.pdf',
      tamanho: pdf.byteLength,
    })
    expect(arquivo.detalhes.status).toBe(200)
  })

  it('sem filename* usa o filename simples, e sem Content-Disposition o nome vem nulo', async () => {
    const comNome = apiSimulada({
      status: 200,
      bruto: pdf,
      cabecalhos: { 'content-disposition': 'attachment; filename="audio.ogg"' },
    })
    const semNome = apiSimulada({ status: 200, bruto: pdf })

    const primeiro = await LeroLero({ chave: CHAVE_DE_TESTE, efeitos: comNome.efeitos }).midias.baixar('med_1')
    const segundo = await LeroLero({ chave: CHAVE_DE_TESTE, efeitos: semNome.efeitos }).midias.baixar('med_1')

    expect(primeiro.dados?.nome).toBe('audio.ogg')
    expect(segundo.dados?.nome).toBeNull()
  })

  it('mídia que não existe ou fora do escopo da chave volta como 404 com o erro da API, sem lançar', async () => {
    const api = apiSimulada({ status: 404, corpo: erro('EXM-0007', 'Mídia não encontrada.', 4) })
    const lero = LeroLero({ chave: CHAVE_DE_TESTE, efeitos: api.efeitos })

    const arquivo = await lero.midias.baixar('med_naoexiste')

    expect(arquivo.sucesso).toBe(false)
    expect(arquivo.dados).toBeNull()
    expect(arquivo.erro).toMatchObject({ categoria: 'nao_encontrado', status: 404, code: 'EXM-0007' })
  })

  it('arquivo maior que o limite pedido falha como resposta_grande', async () => {
    const api = apiSimulada({ status: 200, bruto: pdf })
    const lero = LeroLero({ chave: CHAVE_DE_TESTE, efeitos: api.efeitos })

    const arquivo = await lero.midias.baixar('med_1', { limiteDaRespostaBytes: 4 })

    expect(arquivo.erro).toMatchObject({ categoria: 'resposta_grande', limiteBytes: 4 })
  })

  it('os métodos JSON continuam pedindo application/json', async () => {
    const api = apiSimulada({ status: 200, corpo: sucesso({ id: 'med_1' }) })
    const lero = LeroLero({ chave: CHAVE_DE_TESTE, efeitos: api.efeitos })

    const midia = await lero.midias.obter('med_1')

    expect(api.chamadas[0]?.cabecalhos.get('accept')).toBe('application/json')
    expect(midia.dados).toEqual({ id: 'med_1' })
  })
})

describe('ambiente', () => {
  it('teste ou produção pela própria chave, sem configuração', () => {
    expect(LeroLero({ chave: 'lero_test_x' }).ambiente).toBe('teste')
    expect(LeroLero({ chave: 'lero_live_x' }).ambiente).toBe('producao')
    expect(LeroLero({ chave: 'outra' }).ambiente).toBeNull()
  })
})

describe('conversas: handoff e devolução', () => {
  const conversa = {
    id: 'cnv_1',
    cliente: null,
    numero: { id: 'num_1', telefone: '+5511984213307' },
    contato: { telefone: '+5511993185520', nome: 'Ana' },
    janela: { aberta: true, abertaAte: '2026-12-17T10:00:00+00:00' },
    controle: 'automacao',
    atendimento: {
      id: 'atd_1',
      estado: 'aguardando_humano',
      origem: 'integracao',
      atendente: null,
      motivo: 'Cliente quer negociar o boleto.',
      abertoEm: '2026-12-16T10:00:00+00:00',
      assumidoEm: null,
      expiraEm: '2026-12-17T10:00:00+00:00',
      encerradoEm: null,
      motivoDoEncerramento: null,
    },
  }

  it('o handoff devolve a conversa com o atendimento aguardando uma pessoa', async () => {
    const api = apiSimulada({ status: 200, corpo: sucesso(conversa) })
    const lero = LeroLero({ chave: CHAVE_DE_TESTE, efeitos: api.efeitos })

    const resultado = await lero.conversas.handoff('cnv_1', { motivo: 'Cliente quer negociar o boleto.' })

    if (!resultado.sucesso) throw new Error('o handoff deveria dar certo')
    expect(resultado.dados.atendimento?.estado).toBe('aguardando_humano')
    expect(resultado.dados.controle).toBe('automacao')
  })

  it('devolver sem atendimento aberto volta EXCV-0003, sem lançar', async () => {
    const api = apiSimulada({ status: 409, corpo: erro('EXCV-0003', 'Esta conversa já está com a automação.', 3) })
    const lero = LeroLero({ chave: CHAVE_DE_TESTE, efeitos: api.efeitos })

    const resultado = await lero.conversas.devolver('cnv_1')

    expect(resultado.sucesso).toBe(false)
    expect(ehErro(resultado, Erros.Conversas.JaComAutomacao)).toBe(true)
    expect(resultado.erro).toMatchObject({ status: 409, code: 'EXCV-0003' })
  })

  it('conversa de outro cliente volta EXCV-0001 (404)', async () => {
    const api = apiSimulada({ status: 404, corpo: erro('EXCV-0001', 'Conversa não encontrada.', 4) })
    const lero = LeroLero({ chave: CHAVE_DE_TESTE, efeitos: api.efeitos })

    const resultado = await lero.conversas.obter('cnv_outra')

    expect(resultado.erro).toMatchObject({ categoria: 'nao_encontrado', status: 404, code: 'EXCV-0001' })
  })
})

describe('templates.adicionarClientes', () => {
  it('conta direta volta EXA-0005 (403), sem lançar', async () => {
    const api = apiSimulada({
      status: 403,
      corpo: erro(
        'EXA-0005',
        'A conta direta tem um cliente só. Para cadastrar clientes, a conta precisa ser uma revenda: fale com a gente.',
        6,
      ),
    })
    const lero = LeroLero({ chave: CHAVE_DE_TESTE, efeitos: api.efeitos })

    const resultado = await lero.templates.adicionarClientes('tpl_1', { clientes: ['clinica-sorriso'] })

    expect(resultado.erro).toMatchObject({ status: 403, code: 'EXA-0005' })
  })
})
