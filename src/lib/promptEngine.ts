import type {
  AppLanguage,
  BookletFormState,
  ContentModel,
  CoverType,
  GeneratedPageItem,
  IllustrationStyle,
  StudySheetType,
  TitleStyle,
} from '../types';

export const SUBJECT_OPTIONS = [
  'Matemática',
  'Radiologia Médica',
  'Anatomia Radiológica',
  'Física das Radiações',
  'Proteção Radiológica',
  'Raciocínio Lógico',
  'Ciências',
  'Língua Portuguesa',
  'História',
  'Geografia',
  'Biologia',
  'Química',
  'Física',
  'Artes',
  'Inglês',
];

export const EDUCATION_LEVEL_OPTIONS = [
  'Educação Infantil',
  'Fundamental I',
  'Fundamental II',
  'Médio',
  'ENEM/Vestibular/Concurso',
  'Técnico em Radiologia',
  'Superior',
];

export const CONTENT_MODELS: { id: ContentModel; label: string; desc: string }[] = [
  { id: 'other', label: 'Outro', desc: 'Tema livre e versátil' },
  { id: 'mathematics', label: 'Matemática Aplicada', desc: 'Fórmulas, gráficos e resolução passo a passo' },
  { id: 'radiology', label: 'Radiologia Médica', desc: 'Posicionamento, incidências e proteção radiológica' },
  { id: 'coloring', label: 'Aprender Colorindo', desc: 'Traços limpos para colorir e aprender' },
  { id: 'comics', label: 'Histórias em quadrinhos', desc: 'Narrativa visual em quadros didáticos' },
  { id: 'biblical', label: 'Bíblico / Religioso', desc: 'Ensinamentos e passagens ilustradas' },
  { id: 'fitness', label: 'Fitness', desc: 'Treinos, postura e anatomia do movimento' },
  { id: 'exams', label: 'Concursos', desc: 'Resumos esquematizados e foco em provas' },
  { id: 'physiotherapy', label: 'Fisioterapia', desc: 'Reabilitação, biomecânica e exercícios' },
  { id: 'nutrition', label: 'Nutrição', desc: 'Planos alimentares e grupos nutricionais' },
];

export const ILLUSTRATION_STYLES: { id: IllustrationStyle; label: string; promptDesc: string }[] = [
  {
    id: 'hand_drawn',
    label: 'Desenhado à mão',
    promptDesc: 'Ilustração didática desenhada à mão com traços suaves em nanquim e aquarela leve, estética de caderno ilustrado profissional',
  },
  {
    id: 'semi_realistic',
    label: 'Semi-realista',
    promptDesc: 'Ilustração semi-realista detalhada, anatômica e tecnicamente precisa, com iluminação limpa e alta legibilidade',
  },
  {
    id: 'editorial_premium',
    label: 'Ilustrado — Editorial Premium',
    promptDesc: 'Design editorial premium de livro didático moderno, vetores limpos, infográficos organizados, caixas de destaque e tipografia impecável',
  },
  {
    id: 'pixar_3d',
    label: 'Pixar 3D Cinematográfico',
    promptDesc: 'Renderização 3D estilizada estilo animação cinematográfica, cores vibrantes, iluminação suave e personagens expressivos',
  },
  {
    id: 'coloring_bw',
    label: 'Preto e branco — Para colorir',
    promptDesc: 'Desenho em linha preta sobre fundo branco puro (line art), sem preenchimentos escuros, ideal para impressão e colorir',
  },
];

export const TITLE_STYLES: { id: TitleStyle; label: string; promptDesc: string }[] = [
  { id: 'auto', label: 'AUTO', promptDesc: 'Tipografia automática harmonizada com o tema e público-alvo' },
  { id: 'textbook', label: 'Letras de livro didático', promptDesc: 'Tipografia clara e legível de livro didático moderno com subtítulos estruturados' },
  { id: 'hand_lettering', label: 'Lettering desenhado', promptDesc: 'Título em lettering artístico desenhado à mão com faixas e destaques' },
  { id: 'editorial_bold', label: 'Editorial EXTRA BOLD', promptDesc: 'Título de alto impacto em fonte sans-serif extra bold, estilo revista científica/editorial' },
  { id: 'minimalist', label: 'Título minimalista', promptDesc: 'Tipografia minimalista elegante com bastante respiro visual' },
];

const LANG_NAME: Record<AppLanguage, string> = {
  'pt-BR': 'Português do Brasil',
  es: 'Espanhol',
  en: 'Inglês',
};

function getStyleDesc(id: IllustrationStyle): string {
  return ILLUSTRATION_STYLES.find((s) => s.id === id)?.promptDesc || '';
}

function getTitleDesc(id: TitleStyle): string {
  return TITLE_STYLES.find((s) => s.id === id)?.promptDesc || '';
}

export function splitMaterialIntoPages(rawText: string, targetCount: number): string[] {
  const cleaned = rawText.trim();
  if (!cleaned) return [];
  const paragraphs = cleaned
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (paragraphs.length <= 1) {
    const lines = cleaned.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length >= targetCount) {
      const chunkSize = Math.ceil(lines.length / targetCount);
      const chunks: string[] = [];
      for (let i = 0; i < lines.length; i += chunkSize) {
        chunks.push(lines.slice(i, i + chunkSize).join(' — '));
      }
      return chunks.slice(0, targetCount);
    }
  }

  if (paragraphs.length >= targetCount) {
    const chunkSize = Math.ceil(paragraphs.length / targetCount);
    const result: string[] = [];
    for (let i = 0; i < paragraphs.length; i += chunkSize) {
      result.push(paragraphs.slice(i, i + chunkSize).join('\n\n'));
    }
    return result.slice(0, targetCount);
  }

  return paragraphs;
}

export function suggestPageTopicsLocal(form: BookletFormState): string[] {
  const count = Math.max(1, Math.min(40, form.pageCount || 8));
  const theme = form.theme.trim() || 'Tema da Apostila';
  const isMath =
    form.subject.toLowerCase().includes('matemática') ||
    form.subject.toLowerCase().includes('raciocínio') ||
    form.contentModel === 'mathematics' ||
    /equaç|funç|geometr|trigon|cálcul|matriz|probabil|fração|álgebra/i.test(theme);
  const isRad =
    form.subject.toLowerCase().includes('radiologia') ||
    form.subject.toLowerCase().includes('radiaç') ||
    form.contentModel === 'radiology' ||
    /raio-x|raios x|tomograf|ressonân|radiograf|incidên|dosimetr|anatomia/i.test(theme);

  if (isRad) {
    const radPlan = [
      `Capa e Apresentação: ${theme}`,
      `Princípios Físicos e Formação da Imagem em ${theme}`,
      `Anatomia Topográfica Aplicada a ${theme}`,
      `Posicionamento do Paciente e Alinhamento do Raio Central`,
      `Incidências Básicas e Complementares: ${theme}`,
      `Parâmetros Técnicos (kVp, mAs, DFF) e Qualidade da Imagem`,
      `Critérios de Avaliação Radiográfica e Erros Comuns`,
      `Proteção Radiológica (ALARA) e Biossegurança`,
      `Casos Clínicos Comentados e Imagens de Referência`,
      `Exercícios de Fixação e Gabarito Comentado`,
    ];
    return Array.from({ length: count }, (_, i) => radPlan[i] || `Tópico Complementar ${i + 1}: ${theme}`);
  }

  if (isMath) {
    const mathPlan = [
      `Capa e Mapa Conceitual: ${theme}`,
      `Conceitos Fundamentais e Definições de ${theme}`,
      `Propriedades, Fórmulas e Notação Matemática`,
      `Representação Gráfica e Interpretação Visual`,
      `Exemplos Resolvidos Passo a Passo (Nível Básico)`,
      `Aplicações Práticas e Problemas Contextualizados`,
      `Casos Especiais, Armadilhas e Dicas de Prova`,
      `Lista de Exercícios Propostos e Desafios`,
      `Questões Estilo ENEM / Concursos Comentadas`,
      `Resumo de Fórmulas e Gabarito Final`,
    ];
    return Array.from({ length: count }, (_, i) => mathPlan[i] || `Prática Guiada ${i + 1}: ${theme}`);
  }

  const genericPlan = [
    `Capa e Introdução Visual: ${theme}`,
    `Fundamentos Essenciais de ${theme}`,
    `Principais Conceitos e Estrutura`,
    `Como Funciona na Prática: Passo a Passo`,
    `Exemplos Ilustrados e Aplicações`,
    `Pontos de Atenção e Curiosidades`,
    `Resumo Esquemático e Mapa Visual`,
    `Atividades Práticas e Revisão Final`,
  ];

  return Array.from({ length: count }, (_, i) => {
    if (i === 0) return `Capa: ${theme}`;
    if (form.contentModel === 'comics') {
      if (i === count - 1) return `${theme} — Desfecho (${i})`;
      return `${theme} — Desenvolvimento da História (${i})`;
    }
    return genericPlan[i] || `Página ${i + 1}: Aprofundamento em ${theme}`;
  });
}

export function suggestPageDetailsLocal(topics: string[], form: BookletFormState): string[] {
  const theme = form.theme.trim() || 'Tema';
  const isComics = form.category === 'general' && form.contentModel === 'comics';

  return topics.map((topic, idx) => {
    if (idx === 0 && /^capa\b/i.test(topic.trim())) {
      if (isComics) {
        return `Capa da história ${theme}: apresentar visualmente os protagonistas e o ambiente principal, sem grade de quadros e sem numeração.`;
      }
      return `Capa oficial da apostila ${theme}${
        form.targetAudience ? ` voltada para ${form.targetAudience}` : ''
      }, com título em destaque e ilustração principal limpa, sem numeração.`;
    }

    if (isComics) {
      const narrativeIdx = idx;
      const totalNarrative = Math.max(1, topics.length - 1);
      return `Página narrativa ${narrativeIdx} de ${totalNarrative} sobre ${theme}. Avançar a história com 3 a 6 quadros, cenas e diálogos claros em balões de fala${
        form.guidelines ? `, aplicando as orientações: ${form.guidelines.slice(0, 260)}` : ''
      }.`;
    }

    const base = `Abordar "${topic}" com linguagem clara para ${
      form.category === 'school'
        ? `${form.educationLevel}${form.grade ? ` (${form.grade})` : ''}`
        : form.targetAudience || 'o público-alvo'
    }, destacando conceitos-chave de ${theme} em blocos visuais fáceis de memorizar.`;
    if (form.includeExercises && idx === topics.length - 1) {
      return `${base} Incluir 3 a 5 exercícios práticos de fixação com espaço organizado para resposta.`;
    }
    return base;
  });
}

export function buildMusicPrompt(form: BookletFormState, pageIndex: number, topic: string): string {
  const m = form.music;
  const lang = LANG_NAME[form.materialLanguage];
  return [
    `Crie uma página didática vertical (formato A4 3:4) para apostila musical intitulada "${form.theme || 'Apostila Musical'}", Página ${pageIndex + 1}: "${topic}".`,
    `Formato: ${m.format === 'illustrated' ? 'Apostila musical ilustrada' : 'Partitura e exercícios de leitura'}.`,
    `Instrumento: ${m.instrument || 'Violão'} | Nível: ${m.level} | Visual: ${m.visual === 'playful' ? 'Lúdico e colorido' : 'Limpo e profissional'}.`,
    `Notação musical: ${m.notationType} | Clave: ${m.clef} | Compasso: ${m.timeSignature || '4/4'}${m.keySignature ? ` | Tonalidade: ${m.keySignature}` : ''}${m.tempo ? ` | Andamento: ${m.tempo}` : ''}.`,
    m.notesReference ? `Referência de notas/acordes/ABC: ${m.notesReference}.` : '',
    `Estilo de título: ${getTitleDesc(form.titleStyle)}. Idioma de todos os textos: ${lang}.`,
    `Organize a diagramação com pautas nítidas, alta legibilidade, sem cortes nas bordas e visual editorial profissional.`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildBookletPages(form: BookletFormState): GeneratedPageItem[] {
  let topics: string[] = [];

  if (form.origin === 'material' && form.rawMaterialText.trim()) {
    topics = splitMaterialIntoPages(form.rawMaterialText, form.pageCount || 8);
  } else {
    topics = form.pageTopicsText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
  }

  if (topics.length === 0) {
    topics = suggestPageTopicsLocal(form);
  }

  const details =
    form.pageDetails.length === topics.length
      ? form.pageDetails
      : suggestPageDetailsLocal(topics, form);

  const lang = LANG_NAME[form.materialLanguage];
  const styleDesc = getStyleDesc(form.illustrationStyle);
  const titleDesc = getTitleDesc(form.titleStyle);

  return topics.map((topic, idx) => {
    if (form.category === 'music') {
      return {
        pageNumber: idx + 1,
        title: topic,
        summary: details[idx] || '',
        prompt: buildMusicPrompt(form, idx, topic),
        status: 'pending',
      };
    }

    const isCover = idx === 0 && /^capa\b/i.test(topic.trim());
    const contentPageNum = idx; // Capa = 0 (sem número), primeira página de conteúdo = 1
    const isComics = form.category === 'general' && form.contentModel === 'comics';

    const contextLines: string[] = [];
    if (form.category === 'school') {
      contextLines.push(
        `DISCIPLINA: ${form.subject} | NÍVEL: ${form.educationLevel}${form.grade ? ` | SÉRIE/ANO: ${form.grade}` : ''}.`
      );
    } else {
      const modelLabel = CONTENT_MODELS.find((c) => c.id === form.contentModel)?.label || 'Geral';
      contextLines.push(`MODELO VISUAL: ${modelLabel}.`);
      if (form.targetAudience) contextLines.push(`PÚBLICO-ALVO: ${form.targetAudience}.`);
      if (form.objective) contextLines.push(`OBJETIVO DA APOSTILA: ${form.objective}.`);
    }

    const domainHints: string[] = [];
    const isMathContext =
      (form.category === 'school' &&
        (form.subject.toLowerCase().includes('matemática') ||
          form.subject.toLowerCase().includes('raciocínio'))) ||
      (form.category === 'general' && form.contentModel === 'mathematics');
    const isRadContext =
      (form.category === 'school' &&
        (form.subject.toLowerCase().includes('radiologia') ||
          form.subject.toLowerCase().includes('radiaç'))) ||
      (form.category === 'general' && form.contentModel === 'radiology');

    if (isMathContext && !isCover) {
      domainHints.push(
        'Apresente fórmulas matemáticas destacadas em caixas visuais, diagramas geométricos ou gráficos cartesianos limpos e exemplos resolvidos passo a passo.'
      );
    }
    if (isRadContext && !isCover) {
      domainHints.push(
        'Inclua esquema anatômico/radiológico didático claro, indicação visual de incidência/raio central quando aplicável, quadro técnico organizado e destaque de boas práticas.'
      );
    }

    const comicsBlock = isComics
      ? isCover
        ? 'MODELO HISTÓRIAS EM QUADRINHOS (CAPA): Apresentar visualmente os protagonistas e o cenário principal do tema, SEM grade de quadros, SEM balões excessivos e SEM numeração.'
        : 'MODELO HISTÓRIAS EM QUADRINHOS (CONTEÚDO): Composição em história em quadrinhos com 3 a 6 quadros por página, leitura da esquerda para a direita e de cima para baixo. Balões de fala, caixas de narração e expressões claras, sem sobrepor personagens. Manter aparência, roupas e consistência visual entre páginas.'
      : '';

    const otherTopicsContext = topics
      .filter((_, tIdx) => tIdx !== idx)
      .slice(0, 6)
      .join(' | ');

    const prompt = [
      `REGRA ABSOLUTA DE IDIOMA: TODO E QUALQUER TEXTO VISÍVEL GERADO NESTA IMAGEM DEVE ESTAR EXCLUSIVAMENTE EM ${lang.toUpperCase()}, SEM NENHUMA EXCEÇÃO. NUNCA misture idiomas.`,
      `REFERÊNCIAS INTERNAS — NÃO IMPRIMIR: rótulos de planejamento, nomes das seções deste prompt e instruções são apenas para o gerador, nunca texto visível na imagem. Não imprimir "Capa", "Página X de Y", "FOCO EXCLUSIVO DESTA PÁGINA" ou títulos de instruções. Na capa, imprimir apenas o título real da obra.`,
      form.personalizeWithMedia
        ? `PERSONALIZAÇÃO COM IMAGEM DE REFERÊNCIA: Usar a ${
            form.personalizationType === 'logo'
              ? 'logomarca enviada em anexo, integrando-a de forma discreta e harmônica no cabeçalho ou rodapé'
              : 'foto de referência anexada. Preservar rosto, identidade e características da pessoa, adaptando apenas ao estilo escolhido. Criar novas poses, gestos e expressões apropriadas à cena, sem copiar fundo ou objetos originais da foto'
          }.`
        : '',
      `FORMATO: Página vertical A4 (proporção 3:4), pronta para impressão, fundo claro limpo, texto legível e sem cortes nas bordas.`,
      `TÍTULO PRINCIPAL DA OBRA: "${form.theme || 'Material Didático'}".`,
      isCover
        ? `FUNÇÃO DESTA PÁGINA (NÃO IMPRIMIR RÓTULO): Capa oficial da apostila. Exibir em destaque o título "${form.theme || 'Material Didático'}"${
            form.targetAudience ? ` e subtítulo voltado para ${form.targetAudience}` : ''
          }. Sem numeração e sem blocos densos de texto.`
        : `TÓPICO VISÍVEL E FOCO EXCLUSIVO DESTA PÁGINA: "${topic}". Desenvolver apenas este tópico, sem repetir conteúdos de outras páginas (${otherTopicsContext}).`,
      ...contextLines,
      comicsBlock,
      !isCover ? `CONTEÚDO A ABORDAR: ${details[idx] || topic}.` : '',
      form.guidelines ? `ORIENTAÇÕES GERAIS E TEXTO BASE:\n${form.guidelines}` : '',
      !isCover && form.includeExercises
        ? 'Inclua um bloco visual de atividade ou exercício prático de fixação.'
        : '',
      ...domainHints,
      `ESTILO DA ILUSTRAÇÃO: ${styleDesc}.`,
      `ESTILO DO TÍTULO: ${titleDesc}.`,
      isCover
        ? 'NUMERAÇÃO DA PÁGINA (REGRA RÍGIDA): Capa sem número. Não exibir numeração.'
        : `NUMERAÇÃO DA PÁGINA (REGRA RÍGIDA): Exibir somente o número ${contentPageNum}, pequeno e discreto no canto superior direito. Não repetir em outro lugar.`,
      `CHECKLIST FINAL: Idioma exclusivo (${lang}); texto completo, curto e legível; numeração correta; estilo consistente; conteúdo alinhado ao público e ao objetivo.`,
    ]
      .filter(Boolean)
      .join('\n\n');

    return {
      pageNumber: idx + 1,
      title: topic,
      summary: details[idx] || '',
      prompt,
      status: 'pending',
    };
  });
}

export function buildStudySheetPrompt(params: {
  isSchool: boolean;
  theme: string;
  subject: string;
  educationLevel: string;
  grade: string;
  sheetType: StudySheetType;
  targetAudience: string;
  objective: string;
  guidelines: string;
  illustrationStyle: IllustrationStyle;
  titleStyle: TitleStyle;
  materialLanguage: AppLanguage;
  bnccCode: string;
  personalizePhoto: boolean;
}): string {
  const typeMap: Record<StudySheetType, string> = {
    ficha_estudo: 'Ficha de estudo visual esquematizada',
    resumo_visual: 'Resumo visual com mapas e blocos-chave',
    infografico: 'Infográfico educativo vertical',
    ficha_revisao: 'Ficha de revisão rápida pré-prova',
    atividade_ilustrada: 'Atividade ilustrada com questões guiadas',
  };

  return [
    `Crie uma ${typeMap[params.sheetType]} em página única vertical A4 (3:4), com diagramação limpa e altamente didática.`,
    `Tema: "${params.theme || 'Tema da Ficha'}".`,
    params.isSchool
      ? `Disciplina: ${params.subject} | Nível: ${params.educationLevel}${params.grade ? ` | Série/Ano: ${params.grade}` : ''}.`
      : `Público-alvo: ${params.targetAudience || 'Estudantes'} | Objetivo: ${params.objective || 'Fixação rápida do conteúdo'}.`,
    params.bnccCode ? `Alinhamento BNCC: ${params.bnccCode}.` : '',
    params.guidelines ? `Conteúdo e orientações: ${params.guidelines}.` : '',
    `Estilo da ilustração: ${getStyleDesc(params.illustrationStyle)}.`,
    `Estilo do título: ${getTitleDesc(params.titleStyle)}.`,
    `Idioma de todos os textos: ${LANG_NAME[params.materialLanguage]}.`,
    params.personalizePhoto
      ? 'Personalização: reserve espaço ou integre a foto/avatar do professor enviada junto ao prompt.'
      : '',
    `Garanta excelente legibilidade, hierarquia clara de títulos, setas/ícones organizadores e zero texto cortado.`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildCoverPrompt(params: {
  coverType: CoverType;
  isSchool: boolean;
  title: string;
  targetAudience: string;
  objective: string;
  guidelines: string;
  illustrationStyle: IllustrationStyle;
  titleStyle: TitleStyle;
  materialLanguage: AppLanguage;
}): string {
  const kindLabel =
    params.coverType === 'cover'
      ? 'Capa profissional de apostila/material didático (formato vertical A4 3:4)'
      : 'Criativo / arte de divulgação educacional de alto impacto (formato 4:5 ou 3:4)';

  return [
    `Crie um(a) ${kindLabel}.`,
    `Título / chamada principal em grande destaque: "${params.title || 'Título do Material'}".`,
    `Contexto: ${params.isSchool ? 'Material escolar/acadêmico' : 'Qualquer assunto / curso livre'}.`,
    params.targetAudience ? `Público-alvo: ${params.targetAudience}.` : '',
    params.objective ? `Objetivo: ${params.objective}.` : '',
    params.guidelines ? `Elementos visuais e orientações: ${params.guidelines}.` : '',
    `Estilo da ilustração: ${getStyleDesc(params.illustrationStyle)}.`,
    `Estilo do título: ${getTitleDesc(params.titleStyle)}.`,
    `Idioma obrigatório do texto: ${LANG_NAME[params.materialLanguage]}.`,
    `Composição equilibrada, cores harmônicas, título perfeitamente legível e estética editorial profissional.`,
  ]
    .filter(Boolean)
    .join('\n');
}
