(() => {
  'use strict';
  const app = document.getElementById('clickgui-preview');
  if (!app) return;

  const list = document.getElementById('client-module-list');
  const tabs = app.querySelector('.client-tabs');
  const settings = document.getElementById('client-settings');
  const search = document.getElementById('client-search');
  const scene = document.getElementById('client-scene');
  if (!list || !settings || !search || !scene) return;

  const modules = [
    {id:'darkSky', group:'visual', name:'Тёмное небо', desc:'Атмосфера и оттенки мира', defaultOn:true},
    {id:'softGlow', group:'visual', name:'Мягкое свечение', desc:'Цвет и интенсивность эффекта', defaultOn:false},
    {id:'particles', group:'visual', name:'Частицы', desc:'Стиль и плотность эффектов', defaultOn:true},
    {id:'fullbright', group:'visual', name:'Полная яркость', desc:'Видимость в тёмных местах', defaultOn:false},
    {id:'targetEsp', group:'visual', name:'Target ESP', desc:'Маркер цели в предпросмотре', defaultOn:true},
    {id:'weather', group:'visual', name:'Погода', desc:'Лёгкий дождь в окне игры', defaultOn:false},
    {id:'targetHud', group:'hud', name:'Панель цели', desc:'Компактный игровой HUD', defaultOn:true},
    {id:'armorHud', group:'hud', name:'Индикатор брони', desc:'Состояние экипировки', defaultOn:true},
    {id:'coordinates', group:'hud', name:'Координаты', desc:'Положение игрока в мире', defaultOn:false},
    {id:'smoothAnimations', group:'animations', name:'Плавные анимации', desc:'Настройка движения интерфейса', defaultOn:true},
    {id:'handSwing', group:'animations', name:'Анимация рук', desc:'Плавное движение рук', defaultOn:true},
    {id:'damageTilt', group:'animations', name:'Наклон при уроне', desc:'Эффект получения урона', defaultOn:false}
  ];

  let saved = {};
  try { saved = JSON.parse(localStorage.getItem('sv-clickgui-preview') || '{}'); } catch (_) {}
  modules.forEach(module => {
    module.on = typeof saved.states?.[module.id] === 'boolean' ? saved.states[module.id] : module.defaultOn;
  });
  let theme = ['nature','gray','blue'].includes(saved.theme) ? saved.theme : 'nature';
  let accent = saved.accent || '#aeb8c7';
  let size = Number(saved.size) || 100;
  let category = 'overview';
  let tab = 'all';
  const themeNames = {nature:'ТЁМНЫЙ ЛЕС', gray:'ГОРНОЕ ОЗЕРО', blue:'СИНИЙ ТУМАН'};

  if (!scene.querySelector('.target-mark')) {
    scene.insertAdjacentHTML('beforeend', '<span class="target-mark" aria-hidden="true"></span><span class="scene-particles" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>');
  }

  function persist() {
    localStorage.setItem('sv-clickgui-preview', JSON.stringify({
      states: Object.fromEntries(modules.map(module => [module.id, module.on])), theme, accent, size
    }));
  }

  function applyLook() {
    const enabled = id => modules.find(module => module.id === id)?.on;
    scene.dataset.theme = theme;
    scene.dataset.fullbright = String(enabled('fullbright'));
    scene.classList.toggle('has-glow', enabled('softGlow'));
    scene.classList.toggle('target-off', !enabled('targetEsp'));
    scene.classList.toggle('particles-on', enabled('particles'));
    scene.classList.toggle('weather-on', enabled('weather'));
    scene.classList.toggle('hud-off', !enabled('targetHud'));
    scene.classList.toggle('animations-off', !enabled('smoothAnimations'));
    app.style.setProperty('--client-accent', accent);
    document.getElementById('client-theme-label').textContent = themeNames[theme];
    document.getElementById('scene-caption').textContent = themeNames[theme] + ' · 26.3';
    document.getElementById('client-theme').value = theme;
    document.getElementById('client-size').value = size;
    document.getElementById('client-size-label').textContent = size + '%';
    scene.style.height = (size * 3.5) + 'px';
    app.querySelectorAll('[data-cg-accent]').forEach(button => {
      button.classList.toggle('active', button.dataset.cgAccent === accent);
    });
  }

  function matchingModules() {
    const query = search.value.trim().toLocaleLowerCase('ru');
    return modules.filter(module =>
      (category === 'overview' || module.group === category) &&
      (tab === 'all' || (tab === 'visual' && module.group === 'visual') || (tab === 'interface' && module.group !== 'visual')) &&
      (!query || (module.name + ' ' + module.desc).toLocaleLowerCase('ru').includes(query))
    );
  }

  function drawList() {
    const isSettings = category === 'settings';
    settings.hidden = !isSettings;
    list.hidden = isSettings;
    tabs.hidden = isSettings;
    app.querySelectorAll('[data-cg-category]').forEach(button => {
      button.classList.toggle('side-active', button.dataset.cgCategory === category);
    });
    app.querySelectorAll('[data-cg-tab]').forEach(button => {
      button.classList.toggle('active', button.dataset.cgTab === tab);
    });
    if (isSettings) return;
    const visible = matchingModules();
    list.innerHTML = visible.length ? visible.map(module =>
      `<div class="module-row"><span><b>${module.name}</b><small>${module.desc}</small></span><button type="button" class="module-toggle" data-module="${module.id}" aria-label="Переключить ${module.name}" aria-pressed="${module.on}"><span></span></button></div>`
    ).join('') : '<p class="client-empty">Ничего не найдено</p>';
  }

  app.querySelectorAll('[data-cg-category]').forEach(button => button.addEventListener('click', () => {
    category = button.dataset.cgCategory;
    drawList();
  }));
  app.querySelectorAll('[data-cg-tab]').forEach(button => button.addEventListener('click', () => {
    tab = button.dataset.cgTab;
    drawList();
  }));
  list.addEventListener('click', event => {
    const button = event.target.closest('[data-module]');
    if (!button) return;
    const module = modules.find(item => item.id === button.dataset.module);
    if (!module) return;
    module.on = !module.on;
    applyLook();
    persist();
    drawList();
  });
  search.addEventListener('input', drawList);
  document.getElementById('client-theme').addEventListener('change', event => {
    theme = event.target.value;
    applyLook();
    persist();
  });
  app.querySelector('[data-cg-theme]').addEventListener('click', () => {
    theme = ({nature:'gray', gray:'blue', blue:'nature'})[theme];
    applyLook();
    persist();
  });
  app.querySelectorAll('[data-cg-accent]').forEach(button => button.addEventListener('click', () => {
    accent = button.dataset.cgAccent;
    applyLook();
    persist();
  }));
  document.getElementById('client-size').addEventListener('input', event => {
    size = Number(event.target.value);
    applyLook();
    persist();
  });
  app.querySelector('[data-cg-reset]').addEventListener('click', () => {
    localStorage.removeItem('sv-clickgui-preview');
    modules.forEach(module => { module.on = module.defaultOn; });
    theme = 'nature'; accent = '#aeb8c7'; size = 100; category = 'overview'; tab = 'all'; search.value = '';
    applyLook(); drawList();
  });

  applyLook();
  drawList();
})();