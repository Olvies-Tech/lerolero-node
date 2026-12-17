// Conferência em tempo de compilação (`pnpm tipos`): cada tipo de evento do SDK tem exatamente os campos do exemplo do
// catálogo do backend, em todos os níveis, e o exemplo cabe no tipo. O teste de contrato do backend
// (ContratoDosWebhooksTests) prende cada exemplo ao corpo que a API publica, então isto confere o SDK com o payload real.
// Se a API ganhar, tirar ou renomear um campo de evento, gere o catálogo de novo (pnpm eventos:atualizar) e isto quebra.
import type { EventoDoWebhook, NomeDoEvento } from '../src/v1/index.js'
import type { CATALOGO_DE_EVENTOS } from './catalogo-de-eventos.gerado.js'

type Catalogo = typeof CATALOGO_DE_EVENTOS
type Confere<Resultado extends true> = Resultado

type Igual<A, B> = [A] extends [B] ? ([B] extends [A] ? true : { sobra: Exclude<B, A> }) : { falta: Exclude<A, B> }

type ChavesIguais<Real, DoSdk, Caminho extends string> = [Exclude<keyof Real, keyof DoSdk>] extends [never]
  ? [Exclude<keyof DoSdk, keyof Real>] extends [never]
    ? true
    : { caminho: Caminho; sobramNoSdk: Exclude<keyof DoSdk, keyof Real> }
  : { caminho: Caminho; faltamNoSdk: Exclude<keyof Real, keyof DoSdk> }

// O metadata é livre (o que o integrador mandou no envio): só os campos do LeroLero são conferidos.
type Profundo<Real, DoSdk, Caminho extends string = ''> = ChavesIguais<Real, DoSdk, Caminho> extends true
  ? {
      [Campo in keyof Real & keyof DoSdk & string]: Campo extends 'metadata'
        ? true
        : Real[Campo] extends readonly unknown[]
          ? true
          : Real[Campo] extends object
            ? Profundo<Real[Campo], NonNullable<DoSdk[Campo]>, `${Caminho}${Campo}.`>
            : true
    }[keyof Real & keyof DoSdk & string]
  : ChavesIguais<Real, DoSdk, Caminho>

type SoLeitura<T> = T extends object ? { readonly [Campo in keyof T]: SoLeitura<T[Campo]> } : T
type Cabe<Real, DoSdk> = Real extends SoLeitura<DoSdk> ? true : { naoCabe: Real }

type DoSdk<Nome extends NomeDoEvento> = Extract<EventoDoWebhook, { evento: Nome }>

type Falhas = Exclude<
  {
    [Nome in keyof Catalogo & NomeDoEvento]:
      | Profundo<Catalogo[Nome], DoSdk<Nome>, `${Nome}: `>
      | Cabe<Catalogo[Nome], DoSdk<Nome>>
  }[keyof Catalogo & NomeDoEvento],
  true
>

export type ConformidadeDosEventos = [
  Confere<Igual<keyof Catalogo, NomeDoEvento>>,
  Confere<[Falhas] extends [never] ? true : Falhas>,
]
