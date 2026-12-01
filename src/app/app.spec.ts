import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { ALIMENTOS } from './data/foods.data';
import { NutritionStore } from './services/nutrition-store';
import { UiOverlay } from './services/ui-overlay';

describe('App', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should open each meal and total card in a separate full-screen page', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    const ui = TestBed.inject(UiOverlay);

    expect(host.querySelector('#meal-page')).toBeNull();
    expect(host.querySelector('#total-page')).toBeNull();

    const desayunoCard = host.querySelector('#card-Desayuno') as HTMLElement;
    expect(desayunoCard).toBeTruthy();
    desayunoCard.click();
    fixture.detectChanges();

    expect(ui.activePage()).toBe('Desayuno');
    expect(host.querySelector('#meal-page')).toBeTruthy();
    expect(host.querySelector('#meal-page .card')).toBeNull();
    expect(host.querySelector('#meal-page .divisor-box')).toBeNull();
    expect(host.querySelector('#meal-page .btn-compartir')?.textContent?.trim()).not.toContain(
      'Compartir alimentos con perfiles',
    );
    expect(desayunoCard.querySelector('#meal-page')).toBeNull();

    const backBtn = host.querySelector('#meal-page .cerrar') as HTMLButtonElement;
    expect(backBtn.textContent?.trim()).toBe('×');
    const mealHeaderButtons = Array.from(host.querySelectorAll('#meal-page .barra button'));
    expect(mealHeaderButtons.some((btn) => btn.textContent?.includes('VDR%'))).toBe(false);
    backBtn.click();
    fixture.detectChanges();

    expect(ui.activePage()).toBeNull();
    expect(host.querySelector('#meal-page')).toBeNull();

    const totalCard = host.querySelector('#card-total') as HTMLElement;
    expect(totalCard).toBeTruthy();
    totalCard.click();
    fixture.detectChanges();

    expect(ui.activePage()).toBe('total');
    expect(host.querySelector('#total-page')).toBeTruthy();
    expect(host.querySelector('#total-page .barra .cerrar')?.textContent?.trim()).toBe('×');
    const totalHeaderButtons = Array.from(host.querySelectorAll('#total-page .barra button'));
    expect(totalHeaderButtons.some((btn) => btn.textContent?.includes('Dist. VDR%'))).toBe(false);
    expect(host.querySelector('#total-page .card')).toBeNull();
    expect(host.querySelector('#total-page #btn-perfiles-total')).toBeNull();
    expect(host.querySelector('#total-page app-body-systems')).toBeNull();
    expect(totalCard.querySelector('#total-page')).toBeNull();
  });

  it('should not render user profile list or profile editor', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    expect(host.querySelector('#lista-usuarios')).toBeNull();
    expect(host.querySelector('#editor-usuario')).toBeNull();
  });

  it('should render floppy disk save icon buttons in VDR and distribution panels', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    const vdrSaveIcon = host.querySelector('#panel .btn-guardar-icono .material-symbols-outlined');
    const distSaveIcon = host.querySelector('#panel2 .btn-guardar-icono .material-symbols-outlined');

    expect(vdrSaveIcon?.textContent?.trim()).toBe('save');
    expect(distSaveIcon?.textContent?.trim()).toBe('save');
  });

  it('should alternate Tabla Nutricional and Editor Manual titles when toggling manual mode', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    (host.querySelector('#card-Desayuno') as HTMLElement).click();
    fixture.detectChanges();

    const tituloTabla = host.querySelector('#titulo-tabla-Desayuno') as HTMLElement;
    const tituloEditor = host.querySelector('#titulo-editor-Desayuno') as HTMLElement;

    expect(tituloTabla.classList.contains('hidden')).toBe(false);
    expect(tituloEditor.classList.contains('hidden')).toBe(true);
    expect(host.querySelector('#btn-aplicar-Desayuno')).toBeTruthy();
    expect(host.querySelector('#btn-volver-tabla-Desayuno')).toBeNull();

    (host.querySelector('#btn-aplicar-Desayuno') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(tituloTabla.classList.contains('hidden')).toBe(true);
    expect(tituloEditor.classList.contains('hidden')).toBe(false);
    expect(host.querySelector('#btn-aplicar-Desayuno')).toBeNull();

    const btnVolver = host.querySelector('#btn-volver-tabla-Desayuno') as HTMLButtonElement;
    expect(btnVolver).toBeTruthy();
    btnVolver.click();
    fixture.detectChanges();

    expect(tituloTabla.classList.contains('hidden')).toBe(false);
    expect(tituloEditor.classList.contains('hidden')).toBe(true);
    expect(host.querySelector('#btn-aplicar-Desayuno')).toBeTruthy();
  });

  it('should render header buttons as icon-buttons with proper accessible labels', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    const leftBtn = host.querySelector('#openSidebar') as HTMLButtonElement;
    const rightBtn = host.querySelector('#openRightSidebar') as HTMLButtonElement;

    expect(leftBtn).toBeTruthy();
    expect(leftBtn.classList.contains('icon-button')).toBe(true);
    expect(rightBtn).toBeTruthy();
    expect(rightBtn.classList.contains('icon-button')).toBe(true);
  });

  it('should display card percentages with one decimal place (0.0%)', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    const desayunoPercentage = host.querySelector('#card-Desayuno .percentage');
    const totalPercentage = host.querySelector('#card-total .percentage');

    expect(desayunoPercentage?.textContent?.trim()).toBe('0.0%');
    expect(totalPercentage?.textContent?.trim()).toBe('0.0%');
  });

  it('should compute Sólidos totales below Agua and render Peso Total, Macronutrientes, and Micronutrientes in separate cards', () => {
    const fixture = TestBed.createComponent(App);
    const store = TestBed.inject(NutritionStore);
    const huevo = ALIMENTOS[0];
    store.agregarAlimento('Desayuno', huevo, 100);
    store.agregarItemManual('Desayuno', 'Agua', 50, 'ml', 50);
    fixture.detectChanges();

    const totales = store.calcularComida('Desayuno');
    expect(totales['Agua']).toBeCloseTo(125.3, 2);
    expect(totales['Sólidos totales']).toBeCloseTo(24.7, 2);

    const host: HTMLElement = fixture.nativeElement;
    (host.querySelector('#card-Desayuno') as HTMLElement).click();
    fixture.detectChanges();

    expect(host.querySelector('#meal-page .seccion-card-carga .vista-toggle-bar')).toBeTruthy();

    let cards = Array.from(host.querySelectorAll('#tabla-Desayuno .seccion-card'));
    expect(cards.length).toBe(2);
    expect(cards[0].querySelector('.seccion-card-title')?.textContent).toContain('Peso Total');
    expect(cards[0].querySelector('.seccion-card-count')?.textContent?.trim()).toBe('150 g');

    const pesoRows = Array.from(cards[0].querySelectorAll('tbody tr:not(.descripcion-nutriente)'));
    expect(pesoRows[0].textContent).toContain('Agua');
    expect(pesoRows[0].textContent).toContain('125.30');
    expect(pesoRows[1].textContent).toContain('Sólidos totales');
    expect(pesoRows[1].textContent).toContain('24.70');
    expect(pesoRows[1].querySelectorAll('td')[3].textContent?.trim()).toBe('—');
    expect(host.querySelector('#tabla-Desayuno .tabla-descripcion-hint')).toBeNull();

    expect(cards[1].querySelector('.seccion-card-title')?.textContent).toContain('Macronutrientes');

    (host.querySelector('#btn-nutrientes-Desayuno') as HTMLButtonElement).click();
    fixture.detectChanges();

    cards = Array.from(host.querySelectorAll('#tabla-Desayuno .seccion-card'));
    expect(cards.length).toBe(3);
    expect(cards[2].querySelector('.seccion-card-title')?.textContent).toContain('Micronutrientes');

    const macroTables = Array.from(cards[1].querySelectorAll('table'));
    expect(macroTables.length).toBe(4);
    expect(
      macroTables.map((t) =>
        t.querySelector('.tabla-categoria-btn span:first-child')?.textContent?.trim(),
      ),
    ).toEqual([
      'Principales',
      'Componentes de proteínas',
      'Componentes de grasas',
      'Componentes de carbohidratos',
    ]);
    macroTables.forEach((t) => {
      const headers = Array.from(t.querySelectorAll('thead th')).map((th) => th.textContent?.trim());
      expect(headers).toEqual(['Nutriente', 'Cantidad', 'Unidad', 'VDR%']);
    });
    expect(macroTables[3].textContent).toContain('Fibra total');
    expect(macroTables[3].textContent).not.toContain('Fibra insoluble');
    expect(macroTables[3].textContent).not.toContain('Fibra soluble');

    const microTables = Array.from(cards[2].querySelectorAll('table'));
    expect(microTables.length).toBe(4);
    expect(
      microTables.map((t) =>
        t.querySelector('.tabla-categoria-btn span:first-child')?.textContent?.trim(),
      ),
    ).toEqual([
      'Vitaminas liposolubles',
      'Vitaminas hidrosolubles',
      'Minerales',
      'Nutrientes condicionalmente esenciales',
    ]);
    microTables.forEach((t) => {
      const headers = Array.from(t.querySelectorAll('thead th')).map((th) => th.textContent?.trim());
      expect(headers).toEqual(['Nutriente', 'Cantidad', 'Unidad', 'VDR%']);
    });

    const cardToggle = cards[1].querySelector('.seccion-card-header-toggle') as HTMLButtonElement;
    cardToggle.click();
    fixture.detectChanges();
    expect(cardToggle.classList.contains('is-collapsed')).toBe(true);
    expect(cards[1].children[1].classList.contains('hidden')).toBe(true);
    cardToggle.click();
    fixture.detectChanges();
    expect(cardToggle.classList.contains('is-collapsed')).toBe(false);

    const subToggle = macroTables[0].querySelector('.tabla-categoria-btn') as HTMLButtonElement;
    subToggle.click();
    fixture.detectChanges();
    const firstMacroRow = macroTables[0].querySelectorAll('tbody tr')[1];
    expect(firstMacroRow.classList.contains('hidden')).toBe(true);

    const editorCards = Array.from(host.querySelectorAll('#editor-Desayuno .seccion-card'));
    expect(editorCards.length).toBe(3);
    expect(editorCards[1].querySelectorAll('table').length).toBe(4);
    expect(editorCards[2].querySelectorAll('table').length).toBe(4);
    expect(
      host.querySelector('#vdr-Desayuno-Sólidos\\ totales')?.textContent?.trim(),
    ).toBe('—');

    store.actualizarVDR({ 'Sólidos totales': 100 });
    fixture.detectChanges();
    const updatedPesoRows = Array.from(
      host.querySelectorAll('#tabla-Desayuno .seccion-card')[0].querySelectorAll('tbody tr:not(.descripcion-nutriente)'),
    );
    expect(updatedPesoRows[1].querySelectorAll('td')[3].textContent?.trim()).toBe('24.7%');
    expect(updatedPesoRows[0].querySelectorAll('td')[3].textContent?.trim()).toBe('—');
    expect(
      host.querySelector('#vdr-Desayuno-Sólidos\\ totales')?.textContent?.trim(),
    ).toBe('24.7%');
  });

  it('should show up to 10 random food suggestions on search focus and default weight to 100g when empty', async () => {
    const fixture = TestBed.createComponent(App);
    const store = TestBed.inject(NutritionStore);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    (host.querySelector('#card-Desayuno') as HTMLElement).click();
    fixture.detectChanges();

    const buscar = host.querySelector('#buscar-Desayuno') as HTMLElement;
    const peso = host.querySelector('#peso-Desayuno') as HTMLElement;
    expect(host.querySelector('.contenedor-buscador .buscador-icon')?.textContent?.trim()).toBe('search');
    expect(peso.getAttribute('placeholder')).toBe('100');

    buscar.dispatchEvent(new FocusEvent('focus'));
    fixture.detectChanges();

    const sugerencias = Array.from(host.querySelectorAll('#sugerencias-Desayuno li button'));
    expect(sugerencias.length).toBe(Math.min(10, ALIMENTOS.length));

    (sugerencias[0] as HTMLButtonElement).click();
    await new Promise((resolve) => setTimeout(resolve, 20));
    fixture.detectChanges();

    const items = store.datosComidas()['Desayuno'];
    expect(items.length).toBe(1);
    expect(items[0].alimento.esManual).toBeFalsy();
    expect(items[0].peso).toBe(100);
  });

  it('should render VdrPanel cards with Energía and Sólidos totales inputs and validate 100% sum in DistributionPanel', () => {
    const fixture = TestBed.createComponent(App);
    const ui = TestBed.inject(UiOverlay);
    const store = TestBed.inject(NutritionStore);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    ui.openPanel('panel');
    fixture.detectChanges();

    expect(host.querySelectorAll('#tabla-vdr .seccion-card').length).toBe(3);
    const vdrEnergia = host.querySelector(
      '#tabla-vdr [contenteditable="true"][data-nutriente="Energía"]',
    ) as HTMLElement;
    const vdrSolidos = host.querySelector(
      '#tabla-vdr [contenteditable="true"][data-nutriente="Sólidos totales"]',
    ) as HTMLElement;
    expect(vdrEnergia).toBeTruthy();
    expect(vdrSolidos).toBeTruthy();
    expect(vdrEnergia.getAttribute('placeholder')).toBe('0.00');
    expect(vdrSolidos.getAttribute('placeholder')).toBe('0.00');

    vdrEnergia.textContent = '20000';
    vdrEnergia.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(vdrEnergia.textContent).toBe('2000');
    expect(vdrEnergia.closest('tr')?.querySelectorAll('td')[3].textContent?.trim()).toBe('100%');

    vdrEnergia.textContent = '2000.5';
    vdrEnergia.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(vdrEnergia.textContent).toBe('2000');

    const vdrB12 = host.querySelector(
      '#tabla-vdr [contenteditable="true"][data-nutriente="Vitamina B12 (cobalamina)"]',
    ) as HTMLElement;
    expect(vdrB12).toBeTruthy();
    vdrB12.textContent = '2.4';
    vdrB12.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(vdrB12.textContent).toBe('2.4');

    vdrB12.textContent = '12345.67';
    vdrB12.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(vdrB12.textContent).toBe('1234.67');

    ui.openPanel('panel2');
    fixture.detectChanges();

    const distHeaders = Array.from(
      host.querySelectorAll('#tabla-distribucion-vdr thead th'),
    ).map((th) => th.textContent?.trim());
    expect(distHeaders).toEqual(['Comida', 'Cantidad', 'Unidad', 'VDR%']);
    const firstDistRowCells = Array.from(
      host.querySelectorAll('#tabla-distribucion-vdr tbody tr:first-child td'),
    );
    expect(firstDistRowCells[1].textContent?.trim()).toBe('—');
    expect(firstDistRowCells[2].textContent?.trim()).toBe('—');

    const desayunoInput = host.querySelector(
      '#tabla-distribucion-vdr input[data-comida="Desayuno"]',
    ) as HTMLInputElement;
    expect(desayunoInput).toBeTruthy();
    expect(desayunoInput.value).toBe('25');

    desayunoInput.value = '2';
    desayunoInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(host.querySelector('#tabla-distribucion-vdr .seccion-card-count')?.textContent).toContain(
      '77% de 100%',
    );

    (host.querySelector('#panel2 .btn-guardar-icono') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(ui.confirmacion().visible).toBe(true);
    expect(ui.confirmacion().soloAviso).toBe(true);
    expect(ui.confirmacion().tipo).toBe('alerta');
    expect(ui.confirmacion().mensaje).toContain('100%');
    expect(host.querySelector('#alerta-cancelar')).toBeNull();
    expect(host.querySelector('#alerta-aceptar')?.textContent?.trim()).toBe('Entendido');
    expect(store.distribucionVDR()['Desayuno']).toBe(25);

    (host.querySelector('#tabla-distribucion-vdr .btn-secundario') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(desayunoInput.value).toBe('25');
    expect(host.querySelector('#tabla-distribucion-vdr .seccion-card-count')?.textContent).toContain(
      'Total: 100%',
    );

    store.compartirResultados('Desayuno');
    fixture.detectChanges();
    expect(ui.toastVisible()).toBe(true);
    expect(ui.toastTipo()).toBe('copiado');
    expect(host.querySelector('#toast .toast-tipo-copiado .toast-subtitulo')).toBeTruthy();
  });

  it('should keep Energía and Sólidos totales read-only and auto-calculated in real time in ManualEditor', () => {
    const fixture = TestBed.createComponent(App);
    const store = TestBed.inject(NutritionStore);
    store.agregarAlimento('Desayuno', ALIMENTOS[0], 100);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    (host.querySelector('#card-Desayuno') as HTMLElement).click();
    fixture.detectChanges();

    const btnAplicar = host.querySelector('#btn-aplicar-Desayuno') as HTMLButtonElement;
    btnAplicar.click();
    fixture.detectChanges();

    expect(
      host.querySelector('#editor-Desayuno [contenteditable][data-nutriente="Energía"]'),
    ).toBeNull();
    expect(
      host.querySelector('#editor-Desayuno [contenteditable][data-nutriente="Sólidos totales"]'),
    ).toBeNull();

    const celdaEnergia = host.querySelector(
      '#editor-Desayuno [data-nutriente-calculado="Energía"]',
    ) as HTMLElement;
    const celdaSolidos = host.querySelector(
      '#editor-Desayuno [data-nutriente-calculado="Sólidos totales"]',
    ) as HTMLElement;
    expect(celdaEnergia).toBeTruthy();
    expect(celdaSolidos).toBeTruthy();
    expect(celdaEnergia.hasAttribute('contenteditable')).toBe(false);
    expect(celdaSolidos.hasAttribute('contenteditable')).toBe(false);
    expect(celdaEnergia.textContent?.trim()).toBe('0.00');
    expect(celdaSolidos.textContent?.trim()).toBe('0.00');

    const inputMacro = (nombre: string, valor: string) => {
      const cel = host.querySelector(
        `#editor-Desayuno [contenteditable][data-nutriente="${nombre}"]`,
      ) as HTMLElement;
      cel.textContent = valor;
      cel.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };

    inputMacro('Agua', '50');
    expect(celdaEnergia.textContent?.trim()).toBe('0.00');
    expect(celdaSolidos.textContent?.trim()).toBe('0.00');

    inputMacro('Proteínas', '25');
    expect(celdaEnergia.textContent?.trim()).toBe('100');
    expect(celdaSolidos.textContent?.trim()).toBe('25');

    inputMacro('Carbohidratos', '2');
    inputMacro('Grasas totales', '1.5');
    expect(celdaEnergia.textContent?.trim()).toBe('121.5');
    expect(celdaSolidos.textContent?.trim()).toBe('28.5');

    const selEnergia = host.querySelector(
      '#editor-Desayuno select[data-unidad="Energía"]',
    ) as HTMLSelectElement;
    selEnergia.value = 'kJ';
    selEnergia.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(celdaEnergia.textContent?.trim()).toBe('508.36');

    const energiaAntes = store.calcularComida('Desayuno')['Energía'] || 0;
    const solidosAntes = store.calcularComida('Desayuno')['Sólidos totales'] || 0;
    (host.querySelector('#editor-Desayuno .editor-dock-btn-apply') as HTMLButtonElement).click();
    fixture.detectChanges();

    const totalesDespues = store.calcularComida('Desayuno');
    expect(totalesDespues['Energía']).toBeCloseTo(energiaAntes + 121.5, 2);
    expect(totalesDespues['Sólidos totales']).toBeCloseTo(solidosAntes + 28.5, 2);
    expect(totalesDespues['Proteínas']).toBeCloseTo(12.6 + 25, 2);
    expect(celdaEnergia.textContent?.trim()).toBe('0.00');
    expect(celdaSolidos.textContent?.trim()).toBe('0.00');
    expect(selEnergia.value).toBe('kcal');

    (host.querySelector('#btn-aplicar-Desayuno') as HTMLButtonElement).click();
    fixture.detectChanges();
    inputMacro('Vitamina C', '500');
    expect(celdaEnergia.textContent?.trim()).toBe('0.00');
    expect(celdaSolidos.textContent?.trim()).toBe('0.5');

    const itemsAntes = store.datosComidas()['Desayuno'].length;
    (host.querySelector('#editor-Desayuno .editor-dock-btn-apply') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(store.datosComidas()['Desayuno'].length).toBe(itemsAntes + 2);
    expect(store.calcularComida('Desayuno')['Energía']).toBeCloseTo(energiaAntes + 121.5, 2);
    expect(store.calcularComida('Desayuno')['Sólidos totales']).toBeCloseTo(
      solidosAntes + 29,
      2,
    );
  });

  it('should enforce 1-ton food weight limit, daily 7-digit nutrient cap, and share Sólidos totales VDR%', () => {
    const fixture = TestBed.createComponent(App);
    const store = TestBed.inject(NutritionStore);
    fixture.detectChanges();

    const manzana = ALIMENTOS.find((a) => a.nombre === 'Manzana cruda')!;
    expect(store.agregarAlimento('Desayuno', manzana, 1000001).ok).toBe(false);
    expect(store.agregarAlimento('Desayuno', manzana, 1000000).ok).toBe(true);

    expect(store.agregarItemManual('Desayuno', 'Agua', 6000000, 'g', 6000000)).toBe(true);
    expect(store.agregarItemManual('Almuerzo', 'Agua', 4000000, 'g', 4000000)).toBe(false);

    store.actualizarVDR({ 'Sólidos totales': 1000 });
    store.vaciarComidas();
    store.agregarAlimento('Desayuno', ALIMENTOS[0], 100);
    const compartido = store.compartirResultados('Desayuno');
    expect(compartido).toContain('Sólidos totales: 24.7 g (2.5%)');
  });

  it('should simulate full user workflows (supplement scoop + 1-ton school canteen + anti-overflow guards)', async () => {
    const fixture = TestBed.createComponent(App);
    const ui = TestBed.inject(UiOverlay);
    const store = TestBed.inject(NutritionStore);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;

    // 1. Personalizar VDR% via UI
    ui.openPanel('panel');
    fixture.detectChanges();

    const setVdrCell = (nombre: string, valor: string) => {
      const cel = host.querySelector(
        `#tabla-vdr [contenteditable="true"][data-nutriente="${nombre}"]`,
      ) as HTMLElement;
      cel.textContent = valor;
      cel.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };

    setVdrCell('Energía', '25000'); // capped to 4 digits -> 2500
    setVdrCell('Proteínas', '150');
    setVdrCell('Sólidos totales', '500');
    setVdrCell('Vitamina B12 (cobalamina)', '2,4'); // comma converted -> 2.4

    (host.querySelector('#panel .btn-guardar-icono') as HTMLButtonElement).click();
    await new Promise((r) => setTimeout(r, 220));
    fixture.detectChanges();
    expect(ui.confirmacion().visible).toBe(true);
    (host.querySelector('#alerta-aceptar') as HTMLButtonElement).click();
    await new Promise((r) => setTimeout(r, 130));
    fixture.detectChanges();

    expect(store.vdr()['Energía']).toBe(2500);
    expect(store.vdr()['Proteínas']).toBe(150);
    expect(store.vdr()['Sólidos totales']).toBe(500);
    expect(store.vdr()['Vitamina B12 (cobalamina)']).toBe(2.4);

    // 2. Desayuno: suplemento de proteína en Editor Manual
    (host.querySelector('#card-Desayuno') as HTMLElement).click();
    fixture.detectChanges();

    (host.querySelector('#btn-aplicar-Desayuno') as HTMLButtonElement).click();
    fixture.detectChanges();

    const setManualCell = (nombre: string, valor: string) => {
      const cel = host.querySelector(
        `#editor-Desayuno [contenteditable][data-nutriente="${nombre}"]`,
      ) as HTMLElement;
      cel.textContent = valor;
      cel.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };

    setManualCell('Proteínas', '25');
    setManualCell('Carbohidratos', '2');
    setManualCell('Grasas totales', '1,5');
    setManualCell('Agua', '250');
    setManualCell('Vitamina B12 (cobalamina)', '2.4');

    const celEnergia = host.querySelector(
      '#editor-Desayuno [data-nutriente-calculado="Energía"]',
    ) as HTMLElement;
    const celSolidos = host.querySelector(
      '#editor-Desayuno [data-nutriente-calculado="Sólidos totales"]',
    ) as HTMLElement;
    expect(celEnergia.textContent?.trim()).toBe('121.5');
    expect(celSolidos.textContent?.trim()).toBe('28.5');

    // Guard: converting 50000 g to mg would exceed 7 digits in cell
    setManualCell('Proteínas', '50000');
    const selProt = host.querySelector(
      '#editor-Desayuno select[data-unidad="Proteínas"]',
    ) as HTMLSelectElement;
    selProt.value = 'mg';
    selProt.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(selProt.value).toBe('g');
    setManualCell('Proteínas', '25');

    (host.querySelector('#editor-Desayuno .editor-dock-btn-apply') as HTMLButtonElement).click();
    fixture.detectChanges();

    const totalesDesayuno = store.calcularComida('Desayuno');
    expect(totalesDesayuno['Proteínas']).toBeCloseTo(25, 2);
    expect(totalesDesayuno['Energía']).toBeCloseTo(121.5, 2);
    expect(totalesDesayuno['Sólidos totales']).toBeCloseTo(28.5, 2);
    expect(totalesDesayuno['Agua']).toBeCloseTo(250, 2);
    expect(totalesDesayuno['Vitamina B12 (cobalamina)']).toBeCloseTo(2.4, 2);
    expect(store.compartirResultados('Desayuno')).toContain('Sólidos totales: 28.5 g (5.7%)');

    (host.querySelector('#meal-page .cerrar') as HTMLButtonElement).click();
    fixture.detectChanges();

    // 3. Almuerzo: simulación de comedor (1 tonelada ok, >1 tonelada bloqueado, tope diario)
    (host.querySelector('#card-Almuerzo') as HTMLElement).click();
    fixture.detectChanges();

    const pesoAlmuerzo = host.querySelector('#peso-Almuerzo') as HTMLElement;
    const buscarAlmuerzo = host.querySelector('#buscar-Almuerzo') as HTMLElement;
    const arroz = ALIMENTOS.find((a) => a.nombre === 'Arroz blanco cocido')!;

    pesoAlmuerzo.textContent = '1000001';
    pesoAlmuerzo.dispatchEvent(new Event('input'));
    buscarAlmuerzo.textContent = 'Arroz';
    buscarAlmuerzo.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    (host.querySelector('#sugerencias-Almuerzo li button') as HTMLButtonElement).click();
    await new Promise((r) => setTimeout(r, 20));
    fixture.detectChanges();
    expect(store.datosComidas()['Almuerzo'].length).toBe(0);

    pesoAlmuerzo.textContent = '1000000';
    pesoAlmuerzo.dispatchEvent(new Event('input'));
    buscarAlmuerzo.textContent = 'Arroz';
    buscarAlmuerzo.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    (host.querySelector('#sugerencias-Almuerzo li button') as HTMLButtonElement).click();
    await new Promise((r) => setTimeout(r, 20));
    fixture.detectChanges();

    expect(store.datosComidas()['Almuerzo'].length).toBe(1);
    expect(store.calcularComida('Almuerzo')['Energía']).toBeCloseTo(arroz.composicion['Energía'] * 10000, 1);

    (host.querySelector('#meal-page .cerrar') as HTMLButtonElement).click();
    fixture.detectChanges();

    // 4. Total diario consolidado y visible sin errores
    expect(store.mostrarResumenTotal()).toBe(true);
    (host.querySelector('#card-total') as HTMLElement).click();
    fixture.detectChanges();
    expect(host.querySelector('#total-page')).toBeTruthy();
    expect(host.querySelector('#tabla-total .seccion-card')).toBeTruthy();
    const totalDia = store.totalesTotalActivo();
    expect(totalDia['Energía']).toBeCloseTo(1300121.5, 1);
  });

  it('should resize right drawer with zero width changes using pure GPU transforms and fixed summary values', async () => {
    const originalInnerWidth = window.innerWidth;
    Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: 375 });

    try {
      const fixture = TestBed.createComponent(App);
      fixture.detectChanges();
      await fixture.whenStable();
      await new Promise((r) => setTimeout(r, 20));

      const host: HTMLElement = fixture.nativeElement;
      const rightSidebar = host.querySelector('#rightSidebar') as HTMLElement;
      const rightInner = host.querySelector('#rightSidebarInner') as HTMLElement;
      const summaryVal = host.querySelector('#rightSidebar .right-summary-row strong') as HTMLElement;
      const openRightBtn = host.querySelector('#openRightSidebar') as HTMLButtonElement;

      // 1. Open right drawer from 0 -> 290px (85px off-screen on 375px viewport)
      openRightBtn.click();
      fixture.detectChanges();
      expect(rightSidebar.getAttribute('data-state')).toBe('1');
      expect(rightSidebar.style.width).toBe('');
      expect(rightSidebar.style.transform).toBe('translateX(85px)');
      expect(summaryVal.style.transform).toBe('translateX(-85px)');
      expect(rightInner.style.width).toBe('');
      expect(rightInner.style.transform).toBe('');

      // 2. Touch drag left from 290px toward fullscreen (deltaX = -60 -> mag = 350 -> shift +/-25px)
      const makeTouchEvent = (type: string, clientX: number, clientY: number) => {
        const evt = new Event(type, { bubbles: true, cancelable: true }) as unknown as TouchEvent;
        Object.defineProperty(evt, 'touches', {
          value: type === 'touchend' ? [] : [{ clientX, clientY }],
        });
        return evt;
      };

      document.dispatchEvent(makeTouchEvent('touchstart', 150, 200));
      document.dispatchEvent(makeTouchEvent('touchmove', 90, 200));
      await new Promise((r) => requestAnimationFrame(() => r(undefined)));
      await new Promise((r) => setTimeout(r, 20));

      expect(rightSidebar.style.width).toBe('');
      expect(rightSidebar.style.transform).toBe('translateX(25px)');
      expect(summaryVal.style.transform).toBe('translateX(-25px)');
      expect(rightInner.style.width).toBe('');
      expect(rightInner.style.transform).toBe('');

      // 3. Release snaps cleanly to State 2 (375px fullscreen -> 0px / 0px)
      document.dispatchEvent(makeTouchEvent('touchend', 90, 200));
      fixture.detectChanges();
      expect(rightSidebar.getAttribute('data-state')).toBe('2');
      expect(rightSidebar.style.width).toBe('');
      expect(rightSidebar.style.transform).toBe('translateX(0px)');
      expect(summaryVal.style.transform).toBe('translateX(0px)');

      // 4. Clicking an action in RightSidebar closes from fullscreen via pure transform then resets
      (host.querySelector('#rightSidebar .menu-item') as HTMLButtonElement).click();
      fixture.detectChanges();
      expect(rightSidebar.getAttribute('data-state')).toBe('0');
      expect(rightSidebar.style.width).toBe('');
      expect(rightSidebar.style.transform).toBe('translateX(375px)');
      expect(summaryVal.style.transform).toBe('translateX(-85px)');

      await new Promise((r) => setTimeout(r, 300));
      expect(rightSidebar.style.width).toBe('');
      expect(rightSidebar.style.transform).toBe('translateX(100%)');
      expect(summaryVal.style.transform).toBe('');
    } finally {
      Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        writable: true,
        value: originalInnerWidth,
      });
    }
  });

  it('should filter nutrients in ManualEditor without losing inputs and apply directly from the floating dock', async () => {
    const fixture = TestBed.createComponent(App);
    const store = TestBed.inject(NutritionStore);
    store.agregarAlimento('Desayuno', ALIMENTOS[0], 100);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    (host.querySelector('#card-Desayuno') as HTMLElement).click();
    fixture.detectChanges();

    (host.querySelector('#btn-aplicar-Desayuno') as HTMLButtonElement).click();
    fixture.detectChanges();

    const dock = host.querySelector('#editor-Desayuno .editor-floating-dock') as HTMLElement;
    expect(dock).toBeTruthy();
    expect(dock.classList.contains('is-visible')).toBe(false);

    // 1. Focus Proteínas cell -> dock appears showing focused nutrient
    const protCell = host.querySelector(
      '#editor-Desayuno [contenteditable][data-nutriente="Proteínas"]',
    ) as HTMLElement;
    protCell.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    fixture.detectChanges();

    expect(dock.classList.contains('is-visible')).toBe(true);
    expect(dock.querySelector('.editor-dock-title')?.textContent?.trim()).toBe('Proteínas');
    expect((dock.querySelector('.editor-dock-btn-apply') as HTMLButtonElement).disabled).toBe(true);

    // Enter 25 g Proteínas -> dock shows live summary & enables Aplicar
    protCell.textContent = '25';
    protCell.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(dock.querySelector('.editor-dock-title')?.textContent?.trim()).toBe('1 nutriente listo');
    expect(dock.querySelector('.editor-dock-subtitle')?.textContent?.trim()).toContain('+100 kcal');
    expect((dock.querySelector('.editor-dock-btn-apply') as HTMLButtonElement).disabled).toBe(false);

    // 2. Search "b12" -> hides Proteínas visually while preserving its value, shows Vitamina B12
    const searchInput = host.querySelector('#buscar-manual-Desayuno') as HTMLInputElement;
    expect(searchInput.getAttribute('placeholder')).toBe('Buscar nutriente');
    searchInput.value = 'b12';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const protRow = protCell.closest('tr') as HTMLElement;
    const b12Cell = host.querySelector(
      '#editor-Desayuno [contenteditable][data-nutriente="Vitamina B12 (cobalamina)"]',
    ) as HTMLElement;
    const b12Row = b12Cell.closest('tr') as HTMLElement;

    expect(protRow.classList.contains('hidden')).toBe(true);
    expect(b12Row.classList.contains('hidden')).toBe(false);
    expect(host.querySelector('#editor-Desayuno .editor-search-empty')).toBeNull();

    b12Cell.textContent = '2.4';
    b12Cell.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(dock.querySelector('.editor-dock-title')?.textContent?.trim()).toBe('2 nutrientes listos');

    // 3. No-match query shows empty state and "Mostrar todos" restores list
    searchInput.value = 'zzzznoexiste';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    const emptyState = host.querySelector('#editor-Desayuno .editor-search-empty') as HTMLElement;
    expect(emptyState).toBeTruthy();
    (emptyState.querySelector('button') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(searchInput.value).toBe('');
    expect(protRow.classList.contains('hidden')).toBe(false);

    // 4. Apply directly from floating dock -> adds both Proteínas & B12 + calculated Energía/Sólidos and closes editor
    const energiaAntes = store.calcularComida('Desayuno')['Energía'] || 0;
    const b12Antes = store.calcularComida('Desayuno')['Vitamina B12 (cobalamina)'] || 0;

    (dock.querySelector('.editor-dock-btn-apply') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(host.querySelector('#titulo-tabla-Desayuno')?.classList.contains('hidden')).toBe(false);
    expect(host.querySelector('#titulo-editor-Desayuno')?.classList.contains('hidden')).toBe(true);
    expect(store.calcularComida('Desayuno')['Energía']).toBeCloseTo(energiaAntes + 100, 2);
    expect(store.calcularComida('Desayuno')['Vitamina B12 (cobalamina)']).toBeCloseTo(
      b12Antes + 2.4,
      2,
    );
  });
});


