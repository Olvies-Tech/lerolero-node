# Changelog

As mudanças de cada versão dos três pacotes (`@lerolero/sdk`, `@lerolero/rest` e `@lerolero/types`), que saem sempre
juntos e com o mesmo número.

## 2.0.0 (2026-12-16)

**O JSON da API só ganhou campos; nada foi renomeado nem tirado.** O que a API passou a mandar: o bloco `numero`
(`id` e `telefone`) nos eventos de mensagem, de conversa, de opt-out e de pagamento e no `GET /v1/messages/{id}` (antes
só os eventos de número traziam `numero`, e só com o `telefone`); o `mostrarLeituraAoContato` no cliente; o tipo de
mensagem `contato`; as rotas novas abaixo; e o corpo do 503 de manutenção. As outras mudanças dos tipos são correções:
os tipos dos eventos foram acertados para bater com o payload que a API já publicava, e agora um teste de conformidade
prende cada tipo ao exemplo que a API publica. Quem lia o campo pelo nome que a API manda não precisa mudar nada no
código que roda; o que pode quebrar é a compilação do TypeScript, listada em "Mudanças que podem exigir ajuste".

### Novidades

- `lero.midias.baixar(id)`: baixa o arquivo da mídia recebida (os bytes, o tipo e o nome), com limite de tamanho
  configurável. O `@lerolero/rest` ganhou a leitura binária (`rest.baixar`). (PBI 304)
- `lero.clientes.compliance(cliente)` e `lero.clientes.salvarCompliance(cliente, compliance)`: as palavras de saída e de
  volta por cliente, no modo padrão ou personalizado. (PBI 305)
- `numero` (`id` e `telefone`) nos eventos e na mensagem: responda pela mesma linha com `numero: evento.numero.id`.
  Tipos novos `NumeroResumido` e `IdDoNumero`. (PBI 306)
- Os eventos de conversa no tipo `EventoDoWebhook`: `message.sent_from_panel`, `conversation.handoff_requested`,
  `conversation.assigned` e `conversation.handoff_ended`, com o bloco `conversa` (controle e atendimento). (PBI 306)
- `lero.mensagens.marcarComoLida(id, { digitando })`: os tiques azuis e o "digitando..." para o contato. (PBI 307)
- Envio de cartão de contato: `lero.mensagens.enviar({ to, contato })`. (PBI 307)
- `lero.clientes.editar(cliente, edicao)`: nome, id externo, telefone, site e `mostrarLeituraAoContato`. (PBI 307)
- Manutenção programada: o SDK repete sozinho o 503 `EXP-0001` enquanto o `Retry-After` couber no teto da espera;
  acima disso devolve o erro com `erro.manutencao` (`ate` e `texto`). (PBI 308)
- `lero.conversas.obter(id)`, `lero.conversas.handoff(id, { motivo })` e `lero.conversas.devolver(id, { motivo })`:
  consultar a conversa, pedir uma pessoa da equipe e devolver para a automação.
- `lero.templates.adicionarClientes(id, { clientes, incluirNovos })`: levar o template a mais clientes da revenda.
- Catálogo de erros: `EXP-0001`, `EXM-0013`, `EXM-0014` e a família `EXCV` (conversa, `Erros.Conversas`). Os textos de
  `EXM-0011`, `EXM-0012` e `EXF-0001` a `EXF-0004` passam a vir da documentação pública.

### Mudanças que podem exigir ajuste

Todas são de tipo: o valor que chega em tempo de execução é o mesmo de antes.

| Onde | Antes | Depois |
| --- | --- | --- |
| `message.status_updated`, `mensagem.erro` | `ErroDoItem` (`code`, `description`) | `{ codigo: string; descricao: string \| null }`, os nomes que a API sempre mandou |
| `message.received`, `mensagem.midiaId` | `string \| null` | `IdDaMidia \| null` (`med_...`) |
| `message.button_reply`, `mensagemOriginal` | objeto | objeto `\| null` (a API manda nulo quando não acha a mensagem) |
| `message.sent_from_app`, `contato` | `{ telefone; nome? }` | `TelefoneDoContato` (`{ telefone }`): a API não manda o nome nesse evento |
| Contato dos eventos (`ContatoDoEvento.nome`) | `nome?: string \| null` | `nome: string \| null` (sempre presente) |
| `template.updated`, `status` e `statusAnterior` | `StatusDoTemplate` (`aguardando_numero`) | `StatusDoTemplateNoEvento` (`aguardandonumero`, como o webhook manda) |
| `number.quality_updated`, `numero` e `qualidade` | `{ telefone }` e `string` | `NumeroResumido \| null` e `QualidadeDoTemplate` |
| `number.status`, `numero`, `status` e `coexistencia` | `{ telefone }`, `string` e `string \| null` | `NumeroResumido \| null`, `StatusDoNumero` e `'desconectada' \| null` |
| `contact.opted_out` e `contact.opted_in`, `origem` | `string` | `OrigemDaSaida` |
| `Cliente` | sem `mostrarLeituraAoContato` | `mostrarLeituraAoContato: boolean` |

Se o seu código comparava `evento.status === 'aguardando_numero'` no `template.updated`, a comparação nunca dava
verdadeira: o webhook sempre mandou `aguardandonumero`. Com os tipos novos, o TypeScript aponta isso.

## 1.0.0

Primeira versão: `mensagens`, `midias`, `templates`, `conversas.janela`, `optOuts`, `clientes` e `webhooks`, o cliente
`rest` para as outras rotas, a retentativa com idempotência e o catálogo de erros.
