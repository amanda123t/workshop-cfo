export type SlideType = 'poll' | 'cloud'

export type Slide = {
  index: number
  type: SlideType
  question: string
  tag: string
  options?: string[]
}

export const SLIDES: Slide[] = [
  {
    index: 0,
    type: 'cloud',
    tag: 'Abertura · Nuvem de palavras',
    question: 'Qual é sua maior dor no fechamento mensal?',
  },
  {
    index: 1,
    type: 'poll',
    tag: 'Enquete 1 de 4',
    question: 'Como você usa IA hoje no trabalho?',
    options: [
      'Uso regularmente — faz parte da minha rotina',
      'Uso às vezes — ainda experimentando',
      'Já tentei mas não incorporei na rotina',
      'Ainda não usei — estou aqui para aprender',
    ],
  },
  {
    index: 2,
    type: 'poll',
    tag: 'Enquete 2 de 4',
    question: 'Qual é seu maior receio em adotar IA na área financeira?',
    options: [
      'Segurança e confidencialidade dos dados',
      'Erros nos números — não consigo auditar',
      'Resistência da equipe e mudança cultural',
      'Dificuldade de provar ROI para a diretoria',
    ],
  },
  {
    index: 3,
    type: 'poll',
    tag: 'Enquete 3 de 4',
    question: 'Qual frente geraria mais valor imediato para você?',
    options: [
      'Fechamento mensal automatizado',
      'Análise de contratos e due diligence',
      'Previsão financeira e cenários',
      'Detecção de anomalias e fraudes',
    ],
  },
  {
    index: 4,
    type: 'poll',
    tag: 'Enquete 4 de 4',
    question: 'Em quanto tempo você consegue aprovar um piloto?',
    options: [
      'Menos de 30 dias — tenho autonomia',
      '30 a 90 dias — precisa passar pela TI',
      '90 dias a 6 meses — ciclo orçamentário',
      'Mais de 6 meses — burocracia pesada',
    ],
  },
  {
    index: 5,
    type: 'cloud',
    tag: 'Pós-demo · Nuvem de palavras',
    question: 'Depois do que viu, qual palavra define o potencial disso?',
  },
  {
    index: 6,
    type: 'cloud',
    tag: 'Encerramento · Nuvem de palavras',
    question: 'Qual é o obstáculo número 1 na sua empresa?',
  },
]
