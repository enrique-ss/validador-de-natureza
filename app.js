// === ESTRUTURA DE DADOS ===

const PERGUNTAS = [
    // EIXO 1: INTENÇÃO
    { id: 'intencaoMaliciosa', eixo: 'intencao', peso: 4, texto: 'A ação foi motivada pelo desejo de causar dano, humilhar ou manipular alguém?' },
    { id: 'intencaoConstrutiva', eixo: 'intencao', peso: 0, texto: 'A ação teve o objetivo genuíno de resolver um problema ou melhorar uma situação?' },
    { id: 'intencaoEgoista', eixo: 'intencao', peso: 2, texto: 'A ação foi feita apenas para benefício próprio, ignorando deliberadamente o bem-estar alheio?' },
    { id: 'refletiuAntes', eixo: 'intencao', peso: 0, texto: 'Você refletiu com cuidado sobre as consequências antes de agir?' },
    { id: 'padraoRecorrente', eixo: 'intencao', peso: 0, texto: 'Esse tipo de ação já se repetiu antes, ou faz parte de um padrão recorrente do seu comportamento?' },

    // EIXO 2: CONTEXTO
    { id: 'haAcordoExclusividade', eixo: 'contexto', peso: 0, texto: 'Havia um acordo explícito ou implícito de exclusividade no relacionamento?' },
    { id: 'outraPessoaSabia', eixo: 'contexto', peso: 0, texto: 'A pessoa diretamente afetada sabia da situação real por completo?' },
    { id: 'violouConsentimento', eixo: 'contexto', peso: 2, texto: 'A ação foi realizada sem que a pessoa afetada soubesse ou pudesse escolher participar?' },
    { id: 'envolveVulneravel', eixo: 'contexto', peso: 1, texto: 'A ação envolve alguém em posição vulnerável (criança, dependente, subordinado, pessoa fragilizada)?' },
    {
        id: 'alternativaMenosDanosa',
        eixo: 'contexto',
        peso: 0,
        texto: 'Existia uma alternativa razoável, que causaria menos impacto, e você optou por não segui-la?',
        condicao: (r) => r.get('causouDanoFisico') || r.get('causouDanoFinanceiro') || r.get('causouDanoPsicologicoReputacao')
    },

    // EIXO 3: DANOS
    { id: 'causouDanoFisico', eixo: 'danos', peso: 4, texto: 'A ação causou dano físico visível a alguém?' },
    { id: 'causouDanoFinanceiro', eixo: 'danos', peso: 3, texto: 'A ação causou prejuízo financeiro documentável a alguém?' },
    { id: 'causouDanoPsicologicoReputacao', eixo: 'danos', peso: 2, texto: 'A ação causou sofrimento emocional, angústia ou dano à reputação de alguém?' },
    {
        id: 'houveTentativaReparacao',
        eixo: 'danos',
        peso: 0,
        texto: 'Depois de perceber o impacto, você tentou reparar, se desculpar ou minimizar o dano causado?',
        condicao: (r) => r.get('causouDanoFisico') || r.get('causouDanoFinanceiro') || r.get('causouDanoPsicologicoReputacao')
    },

    // EIXO 4: REAÇÃO
    { id: 'haReacaoNegativa', eixo: 'reacao', peso: 0, texto: 'Há alguma reação negativa de terceiros em relação a esta ação?' },
    { id: 'houveTentativaDialogo', eixo: 'reacao', peso: 0, texto: 'Antes de reagir, a pessoa afetada tentou dialogar com você para entender sua versão?', condicao: 'haReacaoNegativa' },
    { id: 'reacaoEmocionalPura', eixo: 'reacao', peso: 4, texto: 'A reação negativa se baseia puramente em emoção subjetiva (ciúmes, insegurança, posse) sem fundamento lógico?', condicao: 'haReacaoNegativa' },
    { id: 'reacaoDesproporcional', eixo: 'reacao', peso: 3, texto: 'A intensidade da reação é claramente desproporcional à ação realizada?', condicao: 'haReacaoNegativa' },
    { id: 'acordoIrracional', eixo: 'reacao', peso: 2, texto: 'Houve quebra de acordo/expectativa imposta por exigência irracional ou ciúme injustificado?', condicao: 'haReacaoNegativa' },
    { id: 'comportamentoDefensivo', eixo: 'reacao', peso: 0, texto: 'Houve tentativa de esconder ou omitir a ação?', condicao: 'haReacaoNegativa' }
];

const AMPLIFICADORES = [
    {
        condicao: (r) => r.get('intencaoConstrutiva'),
        bonus: -2,
        eixo: 'gravidade',
        descricao: 'Intenção construtiva reduz gravidade'
    },
    {
        condicao: (r) => r.get('refletiuAntes'),
        bonus: -1,
        eixo: 'gravidade',
        descricao: 'Reflexão prévia reduz gravidade'
    },
    {
        condicao: (r) => r.get('houveTentativaReparacao'),
        bonus: -2,
        eixo: 'gravidade',
        descricao: 'Tentativa genuína de reparação reduz gravidade'
    },
    {
        condicao: (r) => r.get('padraoRecorrente'),
        bonus: 2,
        eixo: 'gravidade',
        descricao: 'Padrão recorrente agrava mais que um incidente isolado'
    },
    {
        condicao: (r) => r.get('alternativaMenosDanosa'),
        bonus: 2,
        eixo: 'gravidade',
        descricao: 'Existir uma alternativa menos danosa e não segui-la agrava a responsabilidade'
    },
    {
        condicao: (r) => r.get('haAcordoExclusividade') && !r.get('outraPessoaSabia'),
        bonus: 4,
        eixo: 'gravidade',
        descricao: 'Quebra de acordo de exclusividade sem conhecimento da parte'
    },
    {
        condicao: (r) => r.get('reacaoEmocionalPura'),
        bonus: 4,
        eixo: 'ruido',
        descricao: 'Reação puramente emocional sem fundamento lógico'
    },
    {
        condicao: (r) => r.get('haReacaoNegativa') && r.get('houveTentativaDialogo') === false,
        bonus: 1,
        eixo: 'ruido',
        descricao: 'Reação sem diálogo prévio tende a carregar mais suposição do que fato'
    },
    {
        condicao: (r) => r.get('comportamentoDefensivo') && r.get('reacaoEmocionalPura'),
        bonus: 1,
        eixo: 'ruido',
        descricao: 'Comportamento defensivo diante de ciúme alheio'
    },
    {
        condicao: (r) => r.get('comportamentoDefensivo') && !r.get('reacaoEmocionalPura'),
        bonus: 1,
        eixo: 'gravidade',
        descricao: 'Comportamento defensivo (esconder de uma reação legítima)'
    },
    {
        condicao: (r) => r.get('envolveVulneravel') && (r.get('causouDanoFisico') || r.get('causouDanoFinanceiro') || r.get('causouDanoPsicologicoReputacao') || r.get('violouConsentimento')),
        bonus: 2,
        eixo: 'gravidade',
        descricao: 'Vulnerabilidade alheia amplifica dano real ou violação de consentimento'
    },
    {
        condicao: (r) => !r.get('intencaoConstrutiva') && !r.get('intencaoMaliciosa') && !r.get('intencaoEgoista'),
        bonus: 1,
        eixo: 'gravidade',
        descricao: 'Intenção neutra/indefinida'
    }
];

const CONTRADICOES = [
    {
        condicao: (r) => r.get('haAcordoExclusividade') && r.get('acordoIrracional'),
        aviso: 'Você indicou que havia um acordo de exclusividade E que ele era irracional. Considere se o acordo foi livremente aceito antes de classificá-lo como injusto.',
        penalidade: 1,
        eixo: 'gravidade'
    },
    {
        condicao: (r) => !r.get('outraPessoaSabia') && !r.get('violouConsentimento'),
        aviso: 'Você indicou que a pessoa não sabia da situação real E que o consentimento não foi violado. Isso parece inconsistente — ausência de informação costuma implicar ausência de escolha.',
        penalidade: 1,
        eixo: 'gravidade'
    },
    {
        condicao: (r) => r.get('causouDanoPsicologicoReputacao') && r.get('reacaoEmocionalPura'),
        aviso: 'Você indicou que houve sofrimento emocional/dano à reputação E que a reação é puramente emocional. Sofrimento expresso costuma indicar impacto real, não apenas ruído.',
        penalidade: 1,
        eixo: 'gravidade'
    },
    {
        condicao: (r) => r.get('intencaoConstrutiva') && r.get('alternativaMenosDanosa'),
        aviso: 'Você indicou intenção construtiva E que havia uma alternativa menos danosa que não foi seguida. Vale reconsiderar se a intenção realmente guiou a melhor escolha disponível, ou só a mais conveniente.',
        penalidade: 1,
        eixo: 'gravidade'
    }
];

const QUADRANTES = {
    PROBLEMA_REAL: {
        emoji: '🔴',
        nome: 'PROBLEMA REAL',
        analise: [
            'Seu ato deixou marcas que não podem ser ignoradas',
            'A reação ao seu redor possui fundamento — não é apenas ruído',
            'Este é um conflito real; encará-lo é mais útil do que fugir dele',
            'Os fins não justificam automaticamente os meios quando o dano é concreto e verificável'
        ],
        recomendacao: [
            'Reconheça o dano e escolha ativamente como repará-lo',
            'Fale com franqueza às pessoas afetadas, sem minimizar',
            'Mude a estratégia antes que o mesmo erro se repita',
            'Separe reparação de justificativa: peça desculpas sem se defender ao mesmo tempo'
        ]
    },
    PROBLEMA_SEM_CONFRONTO: {
        emoji: '🟠',
        nome: 'PROBLEMA SEM CONFRONTO',
        analise: [
            'Há um peso objetivo em sua ação, independente de quem sabe disso',
            'Por enquanto, ninguém o confrontou diretamente',
            'Isso não significa que o impacto tenha desaparecido — só que está latente',
            'Silêncio alheio não é o mesmo que ausência de dano'
        ],
        recomendacao: [
            'Decida se a reparação deve vir antes da cobrança externa',
            'Prepare-se para conversar quando a questão emergir',
            'Antecipar a verdade costuma devolver o controle da narrativa a você',
            'Avalie se adiar a conversa é prudência ou apenas evitação'
        ]
    },
    PROBLEMA_MAL_COMUNICADO: {
        emoji: '🟠',
        nome: 'PROBLEMA MAL COMUNICADO',
        analise: [
            'Existe uma falha objetiva na ação, embora a reação a amplifique',
            'A emoção está encobrindo o que de fato importa discutir',
            'Os dois lados precisam enxergar o quadro com mais precisão',
            'Uma reação desproporcional não anula o dano real que a originou'
        ],
        recomendacao: [
            'Assuma a parte que objetivamente lhe cabe, sem tentar equilibrar com a emoção alheia',
            'Fale com calma — quem perde o controle da conversa entrega poder à narrativa mais barulhenta',
            'Separe o dano concreto do espetáculo emocional em torno dele',
            'Se possível, proponha uma conversa fora do calor do momento'
        ]
    },
    DIVERGENCIA_VALORES: {
        emoji: '🔵',
        nome: 'DIVERGÊNCIA DE VALORES',
        analise: [
            'Seu ato não revela uma falha objetiva identificável',
            'Mas as visões de mundo em jogo aqui não coincidem',
            'Não é mero capricho: há valores genuinamente diferentes em choque',
            'Reações fundamentadas em valores distintos merecem ser ouvidas, não descartadas'
        ],
        recomendacao: [
            'Ouça o que a outra pessoa considera inegociável, mesmo discordando',
            'Definam limites explícitos antes do próximo ponto de atrito',
            'Descubra se há espaço para uma aliança, e não apenas concessões unilaterais',
            'Nomeie a divergência como tal — chamar isso de "erro" distorce o problema real'
        ]
    },
    ACAO_ISENTA: {
        emoji: '🟢',
        nome: 'AÇÃO ISENTA',
        analise: [
            'Não encontro peso objetivo relevante nesta escolha',
            'Não há reação externa que exija sua atenção',
            'O caminho está livre de um problema identificável',
            'Ações neutras por natureza não precisam de justificativa retroativa'
        ],
        recomendacao: [
            'Não desperdice energia procurando culpa onde ela não existe',
            'Siga adiante com autonomia e confiança',
            'Guarde essa clareza para quando a culpa alheia vier sem fundamento em outra ocasião'
        ]
    },
    RUIDO_SUBJETIVO: {
        emoji: '🟡',
        nome: 'RUÍDO SUBJETIVO',
        analise: [
            'Sua escolha permanece objetivamente aceitável',
            'A reação parece nascer de emoção e desproporção, não de dano real',
            'O desconforto ao seu redor pertence mais ao medo alheio do que ao seu ato',
            'Ceder aqui reforça que reações desproporcionais funcionam como controle'
        ],
        recomendacao: [
            'Proteja sua autonomia — não há erro objetivo no que fez',
            'Se desejar, converse sobre as inseguranças envolvidas, sem assumir culpa por elas',
            'Não aceite culpa apenas porque alguém não tolera sua liberdade de escolha',
            'Diferencie empatia (ouvir o desconforto) de concessão (mudar de comportamento sem motivo)'
        ]
    }
};

// === ESTADO DA APLICAÇÃO ===

let respostas = new Map();
let perguntaAtual = 0;
let perguntasFiltradas = [];
let eixoAtual = 0;
let ultimoEixoExibido = null;

const eixos = ['intencao', 'contexto', 'danos', 'reacao'];
const nomesEixos = {
    'intencao': 'INTENÇÃO',
    'contexto': 'CONTEXTO',
    'danos': 'DANOS E CONSEQUÊNCIAS',
    'reacao': 'REAÇÃO DE TERCEIROS'
};

const descricoesEixos = {
    'intencao': 'Toda escolha começa por um desejo. Quero entender o seu — e se ele é isolado ou repetido.',
    'contexto': 'Agora, observemos as regras, acordos e alternativas que cercavam esse movimento.',
    'danos': 'Poder sem consequência é uma ilusão. Vamos medir o impacto — e se algo foi feito para reparar.',
    'reacao': 'Por fim, vamos separar uma reação fundamentada do medo, do ciúme e da suposição alheia.'
};

// === FUNÇÕES AUXILIARES DE CONDIÇÃO ===

function avaliarCondicao(condicao) {
    if (!condicao) return true;
    if (typeof condicao === 'function') return !!condicao(respostas);
    return !!respostas.get(condicao);
}

// Verifica se a condição de uma pergunta ainda pode se tornar verdadeira
// (usado só para estimar o total de perguntas restantes, antes de sabermos a resposta)
function condicaoAindaIndefinida(pergunta) {
    if (!pergunta.condicao) return false;
    if (typeof pergunta.condicao === 'function') {
        // Se depende de perguntas ainda não respondidas, tratamos como "possível"
        return true;
    }
    return !respostas.has(pergunta.condicao);
}

function contarTotalEstimado() {
    return PERGUNTAS.filter(p => {
        if (!p.condicao) return true;
        if (condicaoAindaIndefinida(p)) {
            // Ainda não sabemos — mantemos na contagem tentativa
            if (typeof p.condicao === 'function') return true;
            return true;
        }
        return avaliarCondicao(p.condicao);
    }).length;
}

// === FUNÇÕES DE INTERFACE ===

function mostrarTela(telaId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.add('hidden');
    });
    document.getElementById(telaId).classList.remove('hidden');
}

function rolarParaFim() {
    const chat = document.getElementById('chat-messages');
    chat.scrollTo({ top: chat.scrollHeight, behavior: 'smooth' });
}

function criarCarimbo() {
    const carimbo = document.createElement('span');
    carimbo.className = 'time-stamp';
    carimbo.textContent = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    return carimbo;
}

function adicionarMensagemUsuario(texto) {
    const bolha = document.createElement('div');
    bolha.className = 'message-bubble sent';
    bolha.textContent = texto;
    bolha.appendChild(criarCarimbo());
    document.getElementById('chat-messages').appendChild(bolha);
    rolarParaFim();
}

function adicionarMensagemEixo(eixo) {
    const bolha = document.createElement('div');
    bolha.className = 'message-bubble received eixo-header';
    const etiqueta = document.createElement('span');
    etiqueta.className = 'eixo-label';
    etiqueta.textContent = 'Etapa da análise';
    const titulo = document.createElement('h2');
    titulo.textContent = `EIXO: ${nomesEixos[eixo]}`;
    const descricao = document.createElement('p');
    descricao.textContent = descricoesEixos[eixo];
    bolha.append(etiqueta, titulo, descricao, criarCarimbo());
    document.getElementById('chat-messages').appendChild(bolha);
}

function adicionarPergunta(pergunta, numeroAtual, totalEstimado) {
    const chat = document.getElementById('chat-messages');
    const bolha = document.createElement('div');
    bolha.className = 'message-bubble received pergunta-container';
    const numero = document.createElement('div');
    numero.className = 'pergunta-numero';
    numero.textContent = `Questão ${numeroAtual} de ${totalEstimado}`;
    const texto = document.createElement('div');
    texto.className = 'pergunta-texto';
    texto.textContent = pergunta.texto;
    bolha.append(numero, texto, criarCarimbo());

    const botoes = document.createElement('div');
    botoes.className = 'chat-action-buttons horizontal active-response-buttons';
    [['Sim', true, 'primary'], ['Não', false, 'danger']].forEach(([rotulo, valor, estilo]) => {
        const botao = document.createElement('button');
        botao.type = 'button';
        botao.className = `chat-btn-option ${estilo}`;
        botao.textContent = rotulo;
        botao.addEventListener('click', () => responder(valor));
        botoes.appendChild(botao);
    });
    chat.append(bolha, botoes);
    rolarParaFim();
}

function iniciarAvaliacao() {
    respostas = new Map();
    perguntaAtual = 0;
    eixoAtual = 0;
    ultimoEixoExibido = null;
    perguntasFiltradas = PERGUNTAS;

    const botaoInicio = document.querySelector('#tela-inicial .start-button');
    if (botaoInicio) botaoInicio.remove();
    mostrarPergunta();
}

function mostrarPergunta() {
    while (perguntaAtual < perguntasFiltradas.length) {
        const pergunta = perguntasFiltradas[perguntaAtual];

        // Verificar condição (agora aceita string OU função)
        if (pergunta.condicao && !avaliarCondicao(pergunta.condicao)) {
            perguntaAtual++;
            continue;
        }

        // Atualizar eixo se mudou
        const eixoPergunta = pergunta.eixo;
        const indiceEixo = eixos.indexOf(eixoPergunta);

        if (indiceEixo !== -1 && indiceEixo !== eixoAtual) {
            eixoAtual = indiceEixo;
            const tituloEl = document.getElementById('eixo-titulo');
            const descEl = document.getElementById('eixo-descricao');
            if (tituloEl) tituloEl.textContent = `EIXO: ${nomesEixos[eixoPergunta]}`;
            if (descEl) descEl.textContent = descricoesEixos[eixoPergunta];
        }

        const totalEstimado = contarTotalEstimado();
        const numeroAtual = perguntaAtual + 1;

        // Atualizar progresso
        const progresso = (numeroAtual / totalEstimado) * 100;
        const progressEl = document.getElementById('progress-fill');
        if (progressEl) progressEl.style.width = `${Math.min(progresso, 100)}%`;

        const pergNumEl = document.getElementById('pergunta-numero');
        const pergTxtEl = document.getElementById('pergunta-texto');
        if (pergNumEl) pergNumEl.textContent = `Questão ${numeroAtual}`;
        if (pergTxtEl) pergTxtEl.textContent = pergunta.texto;

        if (ultimoEixoExibido !== eixoPergunta) {
            adicionarMensagemEixo(eixoPergunta);
            ultimoEixoExibido = eixoPergunta;
        }
        adicionarPergunta(pergunta, numeroAtual, totalEstimado);

        return;
    }

    calcularDiagnostico();
}

function responder(valor) {
    const pergunta = perguntasFiltradas[perguntaAtual];
    document.querySelector('.active-response-buttons')?.remove();
    adicionarMensagemUsuario(valor ? 'Sim' : 'Não');
    respostas.set(pergunta.id, valor);

    // Se não há reação negativa, pular perguntas restantes do eixo "reação"
    if (pergunta.id === 'haReacaoNegativa' && !valor) {
        perguntaAtual = perguntasFiltradas.length;
        calcularDiagnostico();
        return;
    }

    perguntaAtual++;
    mostrarPergunta();
}

function calcularEixos() {
    let gravidade = 0;
    let ruido = 0;

    const mapeamentoEixos = {
        'intencao': 'gravidade',
        'contexto': 'gravidade',
        'danos': 'gravidade',
        'reacao': 'ruido'
    };

    for (const pergunta of PERGUNTAS) {
        if (!respostas.get(pergunta.id)) continue;

        const eixoFinal = mapeamentoEixos[pergunta.eixo];

        if (eixoFinal === 'gravidade' && pergunta.peso > 0) {
            gravidade += pergunta.peso;
        } else if (eixoFinal === 'ruido' && pergunta.peso > 0) {
            ruido += pergunta.peso;
        }
    }

    for (const amp of AMPLIFICADORES) {
        if (amp.condicao(respostas)) {
            if (amp.eixo === 'gravidade') {
                gravidade += amp.bonus;
            } else if (amp.eixo === 'ruido') {
                ruido += amp.bonus;
            }
        }
    }

    // Nenhum dos dois eixos deve ficar negativo — pontuação é uma medida de peso, não um saldo
    return {
        gravidade: Math.max(0, gravidade),
        ruido: Math.max(0, ruido)
    };
}

function detectarContradicoes() {
    const alertas = [];
    let penalidadeGravidade = 0;
    let penalidadeRuido = 0;

    for (const contradicao of CONTRADICOES) {
        if (contradicao.condicao(respostas)) {
            alertas.push(contradicao.aviso);
            if (contradicao.eixo === 'gravidade') {
                penalidadeGravidade += contradicao.penalidade;
            } else if (contradicao.eixo === 'ruido') {
                penalidadeRuido += contradicao.penalidade;
            }
        }
    }

    return { alertas, penalidadeGravidade, penalidadeRuido };
}

function classificarQuadrante(gravidade, ruido, haReacao) {
    const acaoProblematica = gravidade >= 4;
    const reacaoProblematica = ruido < 3 && haReacao;

    if (acaoProblematica && reacaoProblematica) {
        return QUADRANTES.PROBLEMA_REAL;
    } else if (acaoProblematica && !reacaoProblematica) {
        return haReacao ? QUADRANTES.PROBLEMA_MAL_COMUNICADO : QUADRANTES.PROBLEMA_SEM_CONFRONTO;
    } else if (!acaoProblematica && reacaoProblematica) {
        return QUADRANTES.DIVERGENCIA_VALORES;
    } else if (!acaoProblematica && !haReacao) {
        return QUADRANTES.ACAO_ISENTA;
    } else {
        return QUADRANTES.RUIDO_SUBJETIVO;
    }
}

function descreverIntensidadeGravidade(gravidade) {
    if (gravidade < 4) return null;
    if (gravidade <= 7) return 'Grau: moderado — há responsabilidade real, mas ainda gerenciável.';
    if (gravidade <= 13) return 'Grau: significativo — o impacto exige uma resposta ativa, não apenas reconhecimento.';
    return 'Grau: severo — o acúmulo de fatores agravantes indica que isso não pode ser tratado como deslize pontual.';
}

function descreverIntensidadeRuido(ruido, haReacao) {
    if (!haReacao) return null;
    if (ruido >= 7) return 'Grau do ruído: alto — a reação parece guiada quase inteiramente por emoção, não por fato.';
    if (ruido >= 3) return 'Grau do ruído: moderado — há tanto emoção quanto algum fundamento na reação.';
    return 'Grau do ruído: baixo — a reação tem base concreta, mesmo que desconfortável de ouvir.';
}

function calcularDiagnostico() {
    const eixosCalculados = calcularEixos();
    const contradicoes = detectarContradicoes();
    const haReacao = !!respostas.get('haReacaoNegativa');

    const gravidadeTotal = eixosCalculados.gravidade + contradicoes.penalidadeGravidade;
    const ruidoTotal = eixosCalculados.ruido + contradicoes.penalidadeRuido;

    // A classificação agora usa o total já ajustado pelas contradições,
    // para que o alerta detectado realmente influencie o resultado final.
    const quadrante = classificarQuadrante(gravidadeTotal, ruidoTotal, haReacao);

    document.getElementById('gravidade-valor').textContent = `${gravidadeTotal} pontos`;
    document.getElementById('ruido-valor').textContent = `${ruidoTotal} pontos`;

    // Alertas de contradição
    const alertasContainer = document.getElementById('alertas-container');
    const alertasLista = document.getElementById('alertas-lista');

    if (contradicoes.alertas.length > 0) {
        alertasContainer.classList.remove('hidden');
        alertasLista.innerHTML = '';
        contradicoes.alertas.forEach(alerta => {
            const li = document.createElement('li');
            li.textContent = alerta;
            alertasLista.appendChild(li);
        });
    } else {
        alertasContainer.classList.add('hidden');
    }

    // Quadrante
    document.getElementById('quadrante-emoji').textContent = quadrante.emoji;
    document.getElementById('quadrante-nome').textContent = quadrante.nome;

    // Análise (+ nota de intensidade, quando aplicável)
    const analiseLista = document.getElementById('analise-lista');
    analiseLista.innerHTML = '';
    quadrante.analise.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        analiseLista.appendChild(li);
    });

    const notaGravidade = descreverIntensidadeGravidade(gravidadeTotal);
    const notaRuido = descreverIntensidadeRuido(ruidoTotal, haReacao);
    [notaGravidade, notaRuido].filter(Boolean).forEach(nota => {
        const li = document.createElement('li');
        li.textContent = nota;
        li.classList.add('nota-intensidade');
        analiseLista.appendChild(li);
    });

    // Recomendação
    const recomendacaoLista = document.getElementById('recomendacao-lista');
    recomendacaoLista.innerHTML = '';
    quadrante.recomendacao.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        recomendacaoLista.appendChild(li);
    });

    const diagnostico = document.getElementById('tela-diagnostico');
    document.getElementById('chat-messages').appendChild(diagnostico);
    diagnostico.classList.remove('hidden');
    rolarParaFim();
}

function reiniciar() {
    location.reload();
}

function mostrarInfo() {
    document.getElementById('info-modal').classList.remove('hidden');
}

function fecharInfo() {
    document.getElementById('info-modal').classList.add('hidden');
}