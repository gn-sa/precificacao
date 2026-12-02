const STORAGE_KEY = 'precificacao_dashboard_v1';

const PROJECT_TYPES = [
  {
    id: 'landing',
    name: 'Landing page / 1 página',
    includes: 'Página única: apresentação, serviços e botão de WhatsApp',
    min: 300,
    max: 800,
    base: 550,
    rangeLabel: 'R$ 300 a R$ 800',
    deliverables: [
      'Página única responsiva focada em conversão',
      'Botão direto para WhatsApp',
      'Estrutura pensada para gerar contatos'
    ]
  },
  {
    id: 'institucional',
    name: 'Site institucional completo',
    includes: 'Várias seções, galeria, SEO, responsivo, formulário',
    min: 800,
    max: 2500,
    base: 1500,
    rangeLabel: 'R$ 800 a R$ 2.500',
    deliverables: [
      'Site multi-seções completo e responsivo',
      'SEO básico para aparecer melhor no Google',
      'Galeria e formulário de captação de clientes'
    ]
  },
  {
    id: 'site-admin',
    name: 'Site + painel administrativo',
    includes: 'Site + área admin (cadastros, agenda, relatórios)',
    min: 2500,
    max: 6000,
    base: 4200,
    rangeLabel: 'R$ 2.500 a R$ 6.000',
    deliverables: [
      'Site institucional completo',
      'Painel administrativo com login e cadastros',
      'Controle de agenda ou relatórios internos'
    ]
  },
  {
    id: 'sistema',
    name: 'Sistema / e-commerce robusto',
    includes: 'Login, banco, pagamento, portal do cliente, dashboards',
    min: 5000,
    max: 12000,
    base: 6500,
    rangeLabel: 'R$ 5.000 +',
    deliverables: [
      'Autenticação e banco de dados estruturado',
      'Integração de pagamento ou portal do cliente',
      'Dashboards e fluxos sob medida'
    ]
  },
  {
    id: 'bot',
    name: 'Agente (bot) de WhatsApp',
    includes: 'Setup, treinamento do agente, publicação no número do cliente',
    min: 500,
    max: 1500,
    base: 900,
    rangeLabel: 'R$ 500 a R$ 1.500 (setup)',
    deliverables: [
      'Configuração e treinamento do agente de atendimento',
      'Fluxo de qualificação e respostas rápidas',
      'Publicação no número oficial do cliente'
    ]
  }
];

const RECURRING_REF = [
  {
    name: 'Manutenção do site',
    desc: 'Ajustes, textos novos, fotos, promoções, segurança',
    range: 'R$ 50 a R$ 200 / mês'
  },
  {
    name: 'Manutenção do bot',
    desc: 'Ajustes de fluxo + créditos de mensagem',
    range: 'R$ 100 a R$ 400 / mês'
  },
  {
    name: 'Hospedagem gerenciada',
    desc: 'Você cuida do ar, cobra pela tranquilidade',
    range: 'R$ 30 a R$ 100 / mês'
  }
];

const TAB_META = {
  simulador: {
    title: 'Simulador & Gerador de 3 Pacotes',
    subtitle: 'Monte propostas ancoradas em valor, com opção essencial, completa e premium.'
  },
  clientes: {
    title: 'Clientes & Recorrência',
    subtitle: 'Gerencie orçamentos abertos, projetos fechados e contratos mensais ativos.'
  },
  projecao: {
    title: 'Projeção de Recorrência (MRR)',
    subtitle: 'Simule quantos clientes recorrentes sustentam sua meta mensal.'
  },
  guia: {
    title: 'Tabela & Guia Rápido',
    subtitle: 'Faixas de referência, passo a passo e checklist para não perder dinheiro.'
  }
};

const defaultState = {
  monthlyGoal: 5000,
  selectedPackage: 'completo',
  records: []
};

let state = loadState();
let currentPackages = [];

// Helpers
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaultState };
    const parsed = JSON.parse(raw);
    return {
      monthlyGoal: Number(parsed.monthlyGoal) || 5000,
      selectedPackage: parsed.selectedPackage || 'completo',
      records: Array.isArray(parsed.records) ? parsed.records : []
    };
  } catch {
    return { ...defaultState };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function formatBRL(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0
  }).format(Math.round(value || 0));
}

function roundToTen(value) {
  return Math.max(0, Math.round(value / 10) * 10);
}

function showToast(message) {
  const el = document.getElementById('toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => el.classList.remove('show'), 2600);
}

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Navigation
function initNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      navItems.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
      document.getElementById(`tab-${tab}`).classList.add('active');

      document.getElementById('page-title').textContent = TAB_META[tab].title;
      document.getElementById('page-subtitle').textContent = TAB_META[tab].subtitle;
    });
  });
}

// KPIs & Goal
function updateKPIs() {
  const recorrentes = state.records.filter((r) => r.status === 'recorrente');
  const fechados = state.records.filter((r) => r.status === 'fechado' || r.status === 'recorrente');
  const orcamentos = state.records.filter((r) => r.status === 'orcamento');

  const mrr = recorrentes.reduce((sum, r) => sum + (Number(r.recurring) || 0), 0);
  const onetime = fechados.reduce((sum, r) => sum + (Number(r.setup) || 0), 0);
  const pipeline = orcamentos.reduce((sum, r) => sum + (Number(r.setup) || 0), 0);
  const ticket = fechados.length ? onetime / fechados.length : 0;

  document.getElementById('kpi-mrr').textContent = formatBRL(mrr);
  document.getElementById('kpi-mrr-sub').textContent = `${recorrentes.length} contratos recorrentes`;

  document.getElementById('kpi-onetime').textContent = formatBRL(onetime);
  document.getElementById('kpi-onetime-sub').textContent = `${fechados.length} projetos fechados`;

  document.getElementById('kpi-pipeline').textContent = formatBRL(pipeline);
  document.getElementById('kpi-pipeline-sub').textContent = `${orcamentos.length} orçamentos abertos`;

  document.getElementById('kpi-ticket').textContent = formatBRL(ticket);

  // Sidebar goal uses MRR + fechados vs meta mensal
  const totalAtual = mrr + onetime;
  const pct = state.monthlyGoal > 0 ? Math.min(100, Math.round((totalAtual / state.monthlyGoal) * 100)) : 0;

  document.getElementById('sidebar-current-total').textContent = formatBRL(totalAtual);
  document.getElementById('sidebar-goal-target').textContent = `de ${formatBRL(state.monthlyGoal)}`;
  document.getElementById('sidebar-goal-bar').style.width = `${pct}%`;
  document.getElementById('sidebar-goal-percent').textContent = `${pct}% da meta atingida`;
}

// Simulator
function initSimulator() {
  const select = document.getElementById('project-type');
  PROJECT_TYPES.forEach((p) => {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = `${p.name} (${p.rangeLabel})`;
    select.appendChild(opt);
  });

  const inputs = [
    'client-name',
    'client-pain',
    'project-type',
    'complexity',
    'client-size',
    'is-urgent',
    'is-first-case',
    'free-site-hook',
    'site-maint',
    'bot-maint',
    'hosting-fee',
    'domain-cost',
    'min-months'
  ];

  inputs.forEach((id) => {
    document.getElementById(id).addEventListener('input', calculatePackages);
    document.getElementById(id).addEventListener('change', calculatePackages);
  });

  document.getElementById('copy-proposal-btn').addEventListener('click', copyProposal);
  document.getElementById('save-proposal-btn').addEventListener('click', saveSimulationToPipeline);

  calculatePackages();
}

function calculatePackages() {
  const typeId = document.getElementById('project-type').value;
  const project = PROJECT_TYPES.find((p) => p.id === typeId) || PROJECT_TYPES[0];
  document.getElementById('project-range-hint').textContent = `Referência: ${project.rangeLabel} · ${project.includes}`;

  const complexity = Number(document.getElementById('complexity').value) || 1;
  const clientSize = Number(document.getElementById('client-size').value) || 1;
  const isUrgent = document.getElementById('is-urgent').checked;
  const isFirstCase = document.getElementById('is-first-case').checked;
  const freeSiteHook = document.getElementById('free-site-hook').checked;

  const siteMaint = Math.max(0, Number(document.getElementById('site-maint').value) || 0);
  const botMaint = Math.max(0, Number(document.getElementById('bot-maint').value) || 0);
  const hostingFee = Math.max(0, Number(document.getElementById('hosting-fee').value) || 0);
  const domainCost = Math.max(0, Number(document.getElementById('domain-cost').value) || 0);
  const minMonths = Math.max(1, Number(document.getElementById('min-months').value) || 3);

  let multiplier = complexity * clientSize;
  if (isUrgent) multiplier *= 1.25;
  if (isFirstCase) multiplier *= 0.65;

  const baseSetup = roundToTen(project.base * multiplier);

  const essencialSetup = freeSiteHook ? 0 : roundToTen(baseSetup * 0.75);
  const completoSetup = freeSiteHook ? 0 : baseSetup;
  const premiumSetup = freeSiteHook ? roundToTen(baseSetup * 0.5) : roundToTen(baseSetup * 1.45);

  const baseMonthly = siteMaint + hostingFee;
  const essencialMonthly = freeSiteHook ? Math.max(150, baseMonthly + botMaint) : roundToTen(baseMonthly * 0.7);
  const completoMonthly = baseMonthly + botMaint;
  const premiumMonthly = roundToTen((baseMonthly + Math.max(botMaint, 150)) * 1.25);

  currentPackages = [
    {
      id: 'essencial',
      title: 'Essencial',
      badge: 'Entrada',
      setup: essencialSetup,
      monthly: essencialMonthly,
      minMonths,
      domainCost,
      items: [
        project.deliverables[0],
        freeSiteHook ? 'Site bonificado na contratação recorrente' : 'Entrega enxuta e rápida',
        `Manutenção básica (${minMonths} meses mínimos)`
      ]
    },
    {
      id: 'completo',
      title: 'Completo',
      badge: 'Mais escolhido',
      recommended: true,
      setup: completoSetup,
      monthly: completoMonthly,
      minMonths,
      domainCost,
      items: [
        ...project.deliverables,
        freeSiteHook ? 'Site grátis atrelado ao plano mensal' : 'Ajustes de SEO e conversão',
        `Suporte e manutenção mensal (${minMonths} meses)`
      ]
    },
    {
      id: 'premium',
      title: 'Premium',
      badge: 'Máximo resultado',
      setup: premiumSetup,
      monthly: premiumMonthly,
      minMonths,
      domainCost,
      items: [
        ...project.deliverables,
        'Agente de atendimento / automação avançada',
        'Prioridade no suporte e melhorias mensais contínuas'
      ]
    }
  ];

  renderPackages();
  updateProposalPreview();
}

function renderPackages() {
  const grid = document.getElementById('packages-grid');
  grid.innerHTML = '';

  currentPackages.forEach((pkg) => {
    const card = document.createElement('article');
    card.className = 'package-card' +
      (pkg.recommended ? ' recommended' : '') +
      (state.selectedPackage === pkg.id ? ' selected' : '');

    const ltvYear = pkg.setup + pkg.monthly * 12;

    card.innerHTML = `
      <div class="pkg-top">
        <strong>${pkg.title}</strong>
        <span class="pkg-badge">${pkg.badge}</span>
      </div>
      <div class="pkg-price">${pkg.setup === 0 ? 'Setup R$ 0' : formatBRL(pkg.setup)}</div>
      <div class="pkg-recurring">+ ${formatBRL(pkg.monthly)}/mês</div>
      <ul class="pkg-list">
        ${pkg.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
      </ul>
      <div class="pkg-ltv">
        Compromisso ${pkg.minMonths} meses · 1º ano: <strong>${formatBRL(ltvYear)}</strong>
      </div>
    `;

    card.addEventListener('click', () => {
      state.selectedPackage = pkg.id;
      saveState();
      renderPackages();
      updateProposalPreview();
    });

    grid.appendChild(card);
  });
}

function updateProposalPreview() {
  const clientName = document.getElementById('client-name').value.trim() || 'seu negócio';
  const clientPain = document.getElementById('client-pain').value.trim() || 'atrair mais clientes, passar confiança e agilizar o atendimento';
  const project = PROJECT_TYPES.find((p) => p.id === document.getElementById('project-type').value);
  const domainCost = Number(document.getElementById('domain-cost').value) || 0;
  const minMonths = Number(document.getElementById('min-months').value) || 3;
  const isFirstCase = document.getElementById('is-first-case').checked;

  const lines = [
    `Olá! Preparei a proposta para ${clientName}, focada em resolver: ${clientPain}.`,
    '',
    `Projeto: ${project.name}`,
    '',
    'Opções de investimento:',
    ...currentPackages.map((pkg, idx) => {
      const setupTxt = pkg.setup === 0 ? 'Setup bonificado (R$ 0)' : `Setup único de ${formatBRL(pkg.setup)}`;
      const tag = pkg.recommended ? ' (Recomendado)' : '';
      return `${idx + 1}. Plano ${pkg.title}${tag}: ${setupTxt} + ${formatBRL(pkg.monthly)}/mês (mínimo ${minMonths} meses).`;
    }),
    '',
    `Custos externos repassados: domínio em torno de ${formatBRL(domainCost)}/ano no seu nome (só adquirimos após a aprovação).`
  ];

  if (isFirstCase) {
    lines.push('Condição especial de portfólio: valor reduzido mediante autorização de uso como case e indicação de 2 contatos.');
  }

  lines.push('', 'Qual dessas 3 opções faz mais sentido para o momento de vocês?');

  document.getElementById('proposal-preview').value = lines.join('\n');
}

async function copyProposal() {
  const text = document.getElementById('proposal-preview').value;
  try {
    await navigator.clipboard.writeText(text);
    showToast('Proposta copiada para a área de transferência.');
  } catch {
    const textarea = document.getElementById('proposal-preview');
    textarea.select();
    document.execCommand('copy');
    showToast('Proposta copiada.');
  }
}

function saveSimulationToPipeline() {
  const pkg = currentPackages.find((p) => p.id === state.selectedPackage) || currentPackages[1];
  const project = PROJECT_TYPES.find((p) => p.id === document.getElementById('project-type').value);
  const clientName = document.getElementById('client-name').value.trim() || 'Cliente sem nome';

  state.records.unshift({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    client: clientName,
    project: `${project.name} (${pkg.title})`,
    setup: pkg.setup,
    recurring: pkg.monthly,
    status: 'orcamento',
    createdAt: new Date().toISOString()
  });

  saveState();
  updateKPIs();
  renderClientsTable();
  showToast(`Proposta de ${clientName} salva no pipeline.`);
}

// Clients & Pipeline
function initClientsTab() {
  document.getElementById('filter-status').addEventListener('change', renderClientsTable);
  document.getElementById('new-client-btn').addEventListener('click', () => openClientModal());
  renderClientsTable();
}

function statusLabel(status) {
  const map = {
    orcamento: 'Em negociação',
    fechado: 'Fechado (único)',
    recorrente: 'Recorrente ativo',
    pausado: 'Pausado'
  };
  return map[status] || status;
}

function renderClientsTable() {
  const filter = document.getElementById('filter-status').value;
  const tbody = document.getElementById('clients-tbody');
  const emptyEl = document.getElementById('clients-empty');

  const list = filter === 'all'
    ? state.records
    : state.records.filter((r) => r.status === filter);

  tbody.innerHTML = '';
  emptyEl.hidden = list.length > 0;

  list.forEach((rec) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${escapeHtml(rec.client)}</strong></td>
      <td>${escapeHtml(rec.project)}</td>
      <td>${formatBRL(rec.setup)}</td>
      <td>${formatBRL(rec.recurring)}/mês</td>
      <td><span class="status-pill status-${rec.status}">${statusLabel(rec.status)}</span></td>
      <td>
        <div class="row-actions">
          <button class="btn btn-ghost" data-action="edit" data-id="${rec.id}" type="button">Editar</button>
          <button class="btn btn-danger" data-action="delete" data-id="${rec.id}" type="button">Excluir</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll('button[data-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const action = btn.dataset.action;
      if (action === 'delete') {
        state.records = state.records.filter((r) => r.id !== id);
        saveState();
        updateKPIs();
        renderClientsTable();
        showToast('Registro removido.');
      } else if (action === 'edit') {
        const rec = state.records.find((r) => r.id === id);
        if (rec) openClientModal(rec);
      }
    });
  });
}

// Modal
function openClientModal(existing = null) {
  const dialog = document.getElementById('modal-dialog');
  const title = document.getElementById('modal-title');
  const body = document.getElementById('modal-body');
  const form = document.getElementById('modal-form');

  title.textContent = existing ? 'Editar registro' : 'Novo cliente / proposta';
  body.innerHTML = `
    <div class="form-group">
      <label for="m-client">Cliente</label>
      <input id="m-client" type="text" required value="${escapeHtml(existing ? existing.client : '')}" />
    </div>
    <div class="form-group">
      <label for="m-project">Projeto</label>
      <input id="m-project" type="text" required value="${escapeHtml(existing ? existing.project : 'Site institucional')}" />
    </div>
    <div class="form-row">
      <div class="form-group">
        <label for="m-setup">Setup único (R$)</label>
        <input id="m-setup" type="number" min="0" step="10" value="${existing ? existing.setup : 1000}" />
      </div>
      <div class="form-group">
        <label for="m-recurring">Recorrência (R$/mês)</label>
        <input id="m-recurring" type="number" min="0" step="10" value="${existing ? existing.recurring : 100}" />
      </div>
    </div>
    <div class="form-group">
      <label for="m-status">Status</label>
      <select id="m-status">
        <option value="orcamento" ${existing && existing.status === 'orcamento' ? 'selected' : ''}>Em negociação</option>
        <option value="fechado" ${existing && existing.status === 'fechado' ? 'selected' : ''}>Fechado (único)</option>
        <option value="recorrente" ${existing && existing.status === 'recorrente' ? 'selected' : ''}>Recorrente ativo</option>
        <option value="pausado" ${existing && existing.status === 'pausado' ? 'selected' : ''}>Pausado</option>
      </select>
    </div>
  `;

  form.onsubmit = (e) => {
    e.preventDefault();
    const payload = {
      id: existing ? existing.id : (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
      client: document.getElementById('m-client').value.trim(),
      project: document.getElementById('m-project').value.trim(),
      setup: Number(document.getElementById('m-setup').value) || 0,
      recurring: Number(document.getElementById('m-recurring').value) || 0,
      status: document.getElementById('m-status').value,
      createdAt: existing ? existing.createdAt : new Date().toISOString()
    };

    if (existing) {
      state.records = state.records.map((r) => (r.id === existing.id ? payload : r));
    } else {
      state.records.unshift(payload);
    }

    saveState();
    updateKPIs();
    renderClientsTable();
    dialog.close();
    showToast('Registro salvo.');
  };

  dialog.showModal();
}

function initGoalModal() {
  const dialog = document.getElementById('modal-dialog');
  document.getElementById('modal-cancel').addEventListener('click', () => dialog.close());

  document.getElementById('edit-goal-btn').addEventListener('click', () => {
    const title = document.getElementById('modal-title');
    const body = document.getElementById('modal-body');
    const form = document.getElementById('modal-form');

    title.textContent = 'Definir meta mensal';
    body.innerHTML = `
      <div class="form-group">
        <label for="m-goal">Meta mensal (R$)</label>
        <input id="m-goal" type="number" min="100" step="100" required value="${state.monthlyGoal}" />
      </div>
    `;

    form.onsubmit = (e) => {
      e.preventDefault();
      state.monthlyGoal = Math.max(100, Number(document.getElementById('m-goal').value) || 5000);
      saveState();
      updateKPIs();
      updateProjection();
      dialog.close();
      showToast('Meta mensal atualizada.');
    };

    dialog.showModal();
  });
}

// Projection
function initProjection() {
  const ids = [
    'sim-sites-qty',
    'sim-sites-price',
    'sim-bots-qty',
    'sim-bots-price',
    'sim-host-qty',
    'sim-host-price'
  ];
  ids.forEach((id) => {
    document.getElementById(id).addEventListener('input', updateProjection);
  });
  updateProjection();
}

function updateProjection() {
  const sitesQty = Number(document.getElementById('sim-sites-qty').value) || 0;
  const sitesPrice = Number(document.getElementById('sim-sites-price').value) || 0;
  const botsQty = Number(document.getElementById('sim-bots-qty').value) || 0;
  const botsPrice = Number(document.getElementById('sim-bots-price').value) || 0;
  const hostQty = Number(document.getElementById('sim-host-qty').value) || 0;
  const hostPrice = Number(document.getElementById('sim-host-price').value) || 0;

  document.getElementById('sim-sites-val').textContent = `${sitesQty} clientes`;
  document.getElementById('sim-bots-val').textContent = `${botsQty} clientes`;
  document.getElementById('sim-host-val').textContent = `${hostQty} clientes`;

  const sitesTotal = sitesQty * sitesPrice;
  const botsTotal = botsQty * botsPrice;
  const hostTotal = hostQty * hostPrice;
  const mrr = sitesTotal + botsTotal + hostTotal;
  const annual = mrr * 12;
  const goalPct = state.monthlyGoal > 0 ? Math.round((mrr / state.monthlyGoal) * 100) : 0;

  document.getElementById('proj-mrr').textContent = `${formatBRL(mrr)} / mês`;
  document.getElementById('proj-annual').textContent = `${formatBRL(annual)} / ano`;
  document.getElementById('proj-goal-pct').textContent = `${goalPct}%`;

  document.getElementById('proj-breakdown').innerHTML = `
    <div>Manutenção de sites: <strong>${formatBRL(sitesTotal)}/mês</strong></div>
    <div>Manutenção de bots: <strong>${formatBRL(botsTotal)}/mês</strong></div>
    <div>Hospedagem gerenciada: <strong>${formatBRL(hostTotal)}/mês</strong></div>
  `;
}

// Reference guide tables
function initReferenceTables() {
  const projBody = document.getElementById('ref-projects-tbody');
  projBody.innerHTML = PROJECT_TYPES.map((p) => `
    <tr>
      <td><strong>${escapeHtml(p.name)}</strong></td>
      <td>${escapeHtml(p.includes)}</td>
      <td>${escapeHtml(p.rangeLabel)}</td>
    </tr>
  `).join('');

  const recBody = document.getElementById('ref-recurring-tbody');
  recBody.innerHTML = RECURRING_REF.map((r) => `
    <tr>
      <td><strong>${escapeHtml(r.name)}</strong></td>
      <td>${escapeHtml(r.desc)}</td>
      <td>${escapeHtml(r.range)}</td>
    </tr>
  `).join('');
}

// Export / Import JSON
function initBackupControls() {
  document.getElementById('export-data-btn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `precificacao-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON exportado.');
  });

  document.getElementById('import-data-input').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        state = {
          monthlyGoal: Number(parsed.monthlyGoal) || 5000,
          selectedPackage: parsed.selectedPackage || 'completo',
          records: Array.isArray(parsed.records) ? parsed.records : []
        };
        saveState();
        updateKPIs();
        renderClientsTable();
        updateProjection();
        showToast('Backup importado com sucesso.');
      } catch {
        showToast('Arquivo JSON inválido.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  });
}

// Init
document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initSimulator();
  initClientsTab();
  initGoalModal();
  initProjection();
  initReferenceTables();
  initBackupControls();
  updateKPIs();
});
