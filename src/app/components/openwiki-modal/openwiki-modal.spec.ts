import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { App } from '../../app';
import { UiOverlay } from '../../services/ui-overlay';
import type { OpenwikiGraphData } from './openwiki-modal';

const MOCK_GRAPH: OpenwikiGraphData = {
  schemaVersion: 1,
  okfVersion: '0.2',
  generatedAt: '2026-12-02T23:53:46.932Z',
  language: 'es',
  stats: {
    pages: 3,
    edges: 2,
    claims: 6,
    domains: 3,
  },
  domains: ['architecture', 'concepts', 'root'],
  nodes: [
    {
      id: 'quickstart',
      path: 'openwiki/quickstart.md',
      domain: 'root',
      title: 'Guía rápida',
      type: 'Quickstart',
      description: 'Resumen inicial del stack.',
      language: 'es',
      tags: ['angular-21', 'quickstart'],
      updated: '2026-12-02',
      sources: ['repo://src/app/app.config.ts'],
      verifiedAt: '2026-12-02T23:53:46.932Z',
      claimsCount: 2,
      headings: [{ level: 1, text: 'Guía rápida', id: 'guía-rápida' }],
      links: ['architecture/overview'],
      related: [],
      backlinks: ['concepts/nutrients'],
      body: [
        '# Guía rápida',
        '',
        'Consulta [Visión general](architecture/overview.md) para más detalles.',
        '',
        'Prueba XSS: [Peligro](javascript:alert(1)) y <script>window.__xss=1</script>.',
        '',
        '```mermaid',
        'flowchart LR',
        '  App["App Root"] --> Store["NutritionStore"]',
        '```',
      ].join('\n'),
    },
    {
      id: 'architecture/overview',
      path: 'openwiki/architecture/overview.md',
      domain: 'architecture',
      title: 'Visión general',
      type: 'Overview',
      description: 'Capas de overlays y barras.',
      language: 'es',
      tags: ['architecture'],
      updated: '2026-12-02',
      sources: ['repo://src/app/app.ts'],
      verifiedAt: '2026-12-02T23:53:46.932Z',
      claimsCount: 2,
      headings: [{ level: 1, text: 'Visión general', id: 'visión-general' }],
      links: ['concepts/nutrients'],
      related: [],
      backlinks: ['quickstart'],
      body: '# Visión general\n\nRevisa [Nutrientes](../concepts/nutrients.md).',
    },
    {
      id: 'concepts/nutrients',
      path: 'openwiki/concepts/nutrients.md',
      domain: 'concepts',
      title: 'Modelo de nutrientes',
      type: 'Concept',
      description: 'Regla de 70 nutrientes.',
      language: 'es',
      tags: ['nutrients'],
      updated: '2026-12-02',
      sources: ['repo://src/app/data/nutrients.json'],
      verifiedAt: '2026-12-02T23:53:46.932Z',
      claimsCount: 2,
      headings: [{ level: 1, text: 'Modelo de nutrientes', id: 'modelo-de-nutrientes' }],
      links: ['quickstart'],
      related: [],
      backlinks: ['architecture/overview'],
      body: '# Modelo de nutrientes\n\nVolver a [Guía rápida](../quickstart.md).',
    },
  ],
  edges: [
    { source: 'quickstart', target: 'architecture/overview', kind: 'link' },
    { source: 'architecture/overview', target: 'concepts/nutrients', kind: 'link' },
  ],
};

describe('OpenwikiModal', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('opens from LeftSidebar, loads graph, filters nodes, navigates via wiki links, and blocks unsafe XSS links', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof Request ? input.url : String(input);
      if (url.includes('openwiki-graph.json')) {
        return new Response(JSON.stringify(MOCK_GRAPH), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response('[]', {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });

    const fixture = TestBed.createComponent(App);
    const ui = TestBed.inject(UiOverlay);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    const openBtn = host.querySelector('#sidebar #btn-abrir-openwiki') as HTMLButtonElement;
    expect(openBtn).toBeTruthy();

    openBtn.click();
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 30));
    fixture.detectChanges();

    expect(ui.activePanel()).toBe('openwiki');
    expect(fetchSpy).toHaveBeenCalledWith('/assets/data/openwiki-graph.json');

    const modal = host.querySelector('#openwiki') as HTMLElement;
    expect(modal).toBeTruthy();

    // SVG graph nodes & edges rendered, with larger central hub radius
    expect(modal.querySelectorAll('.ow-node-group').length).toBe(3);
    expect(modal.querySelectorAll('.ow-edge').length).toBe(2);
    const nodeRadii = Array.from(modal.querySelectorAll('.ow-node-group')).map((g) => ({
      label: g.getAttribute('aria-label') ?? '',
      r: Number(g.querySelector('.ow-node-circle')?.getAttribute('r') ?? 0),
    }));
    const quickstartNode = nodeRadii.find((n) => n.label.includes('Guía rápida'));
    const overviewNode = nodeRadii.find((n) => n.label.includes('Visión general'));
    expect(quickstartNode?.r).toBeGreaterThan(overviewNode?.r ?? 999);

    // XSS protection: blocked link has no href, no script tag injected
    expect(modal.querySelector('script')).toBeNull();
    const blocked = modal.querySelector('.ow-blocked-link') as HTMLElement;
    expect(blocked).toBeTruthy();
    expect(blocked.textContent?.trim()).toBe('Peligro');

    // Mermaid diagram steps rendered and toggleable to raw
    expect(modal.querySelector('.ow-mermaid-flow')?.textContent).toContain('App Root');
    (modal.querySelector('.ow-mermaid-toggle') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(modal.querySelector('.ow-mermaid-raw')?.textContent).toContain('flowchart LR');

    // Navigate via inline wiki link in body
    const inlineWikiLink = Array.from(modal.querySelectorAll('.ow-wiki-link')).find((btn) =>
      btn.textContent?.includes('Visión general'),
    ) as HTMLButtonElement;
    expect(inlineWikiLink).toBeTruthy();
    inlineWikiLink.click();
    fixture.detectChanges();

    expect(modal.querySelector('.ow-md-h1')?.textContent).toContain('Visión general');
    expect(modal.querySelector('.ow-doc-footer')?.textContent).toContain('Guía rápida');

    // Search filters page list cleanly
    const search = modal.querySelector('#openwiki-search') as HTMLInputElement;
    search.value = 'nutrientes';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(modal.querySelectorAll('.ow-page-item').length).toBe(1);

    // Close modal cleanly
    (modal.querySelector('.cerrar') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(ui.activePanel()).toBeNull();
  });

  it('supports touch pinch-to-zoom, single-pointer panning, node centering, and markdown table rendering', async () => {
    const graphWithTable: OpenwikiGraphData = {
      ...MOCK_GRAPH,
      nodes: [
        {
          ...MOCK_GRAPH.nodes[0],
          body: [
            '# Guía rápida',
            '',
            '| Propósito | Comando |',
            '| --- | --- |',
            '| Build | `npm run build` |',
          ].join('\n'),
        },
        ...MOCK_GRAPH.nodes.slice(1),
      ],
    };

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof Request ? input.url : String(input);
      if (url.includes('openwiki-graph.json')) {
        return new Response(JSON.stringify(graphWithTable), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response('[]', {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });

    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    (host.querySelector('#sidebar #btn-abrir-openwiki') as HTMLButtonElement).click();
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 30));
    fixture.detectChanges();

    const modal = host.querySelector('#openwiki') as HTMLElement;
    const stage = modal.querySelector('.ow-canvas-stage') as HTMLElement;
    const zoomReadout = modal.querySelector('.ow-zoom-readout') as HTMLButtonElement;
    const graphLayer = modal.querySelector('.ow-graph-svg > g') as SVGGElement;

    expect(zoomReadout.textContent?.trim()).toBe('100%');
    expect(modal.querySelector('.ow-md-table tbody tr')?.textContent).toContain('npm run build');
    expect(modal.querySelector('.ow-doc-header .ow-doc-desc')?.textContent).toContain('Resumen inicial');

    // Simulate 2-finger touch pinch-out (zoom in) on the graph stage
    const dispatchPointer = (
      type: string,
      pointerId: number,
      clientX: number,
      clientY: number,
      pointerType = 'touch',
    ) => {
      const evt = new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        pointerId,
        clientX,
        clientY,
        pointerType,
        button: 0,
      });
      stage.dispatchEvent(evt);
    };

    dispatchPointer('pointerdown', 1, 100, 200);
    dispatchPointer('pointerdown', 2, 200, 200);
    dispatchPointer('pointermove', 2, 300, 200);
    fixture.detectChanges();

    const zoomedInPercent = Number.parseInt(zoomReadout.textContent?.trim() ?? '100', 10);
    expect(zoomedInPercent).toBeGreaterThan(150);

    // Pinch back in (zoom out)
    dispatchPointer('pointermove', 2, 160, 200);
    fixture.detectChanges();
    const zoomedOutPercent = Number.parseInt(zoomReadout.textContent?.trim() ?? '100', 10);
    expect(zoomedOutPercent).toBeLessThan(zoomedInPercent);

    // Release one finger, then pan with remaining finger
    dispatchPointer('pointerup', 2, 160, 200);
    const transformBeforePan = graphLayer.getAttribute('transform');
    dispatchPointer('pointermove', 1, 145, 230);
    fixture.detectChanges();
    expect(graphLayer.getAttribute('transform')).not.toBe(transformBeforePan);

    dispatchPointer('pointerup', 1, 145, 230);
    await new Promise((r) => setTimeout(r, 10));

    // Center selected node and reset view
    const centerBtn = modal.querySelector('button[aria-label="Centrar nodo seleccionado"]') as HTMLButtonElement;
    centerBtn.click();
    fixture.detectChanges();
    expect(Number.parseInt(zoomReadout.textContent?.trim() ?? '100', 10)).toBeGreaterThanOrEqual(125);

    zoomReadout.click();
    fixture.detectChanges();
    expect(zoomReadout.textContent?.trim()).toBe('100%');
    expect(graphLayer.getAttribute('transform')).toBe('translate(0 0) scale(1)');
  });

  it('drags individual nodes without panning canvas and renders contextual non-overlapping labels', async () => {
    const isolatedGraph: OpenwikiGraphData = {
      ...MOCK_GRAPH,
      stats: { ...MOCK_GRAPH.stats, pages: 4 },
      nodes: [
        ...MOCK_GRAPH.nodes,
        {
          id: 'operations/isolated',
          path: 'openwiki/operations/isolated.md',
          domain: 'operations',
          title: 'Nodo Aislado Remoto',
          type: 'Operations',
          description: 'Nodo sin enlace directo con quickstart.',
          language: 'es',
          tags: ['ops'],
          updated: '2026-12-02',
          sources: ['repo://package.json'],
          verifiedAt: '2026-12-02T23:53:46.932Z',
          claimsCount: 1,
          headings: [{ level: 1, text: 'Nodo Aislado Remoto', id: 'nodo-aislado-remoto' }],
          links: [],
          related: [],
          backlinks: [],
          body: '# Nodo Aislado Remoto\n\nSin enlace directo.',
        },
      ],
    };

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof Request ? input.url : String(input);
      if (url.includes('openwiki-graph.json')) {
        return new Response(JSON.stringify(isolatedGraph), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response('[]', {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });

    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    (host.querySelector('#sidebar #btn-abrir-openwiki') as HTMLButtonElement).click();
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 30));
    fixture.detectChanges();

    const modal = host.querySelector('#openwiki') as HTMLElement;
    const stage = modal.querySelector('.ow-canvas-stage') as HTMLElement;
    const graphLayer = modal.querySelector('.ow-graph-svg > g') as SVGGElement;

    // Contextual labels: quickstart & its neighbor architecture/overview show labels,
    // while disconnected non-anchor node hides its label at default zoom (100%)
    const labelsTextAtDefaultZoom = Array.from(modal.querySelectorAll('.ow-node-label')).map((el) =>
      el.textContent?.trim(),
    );
    expect(labelsTextAtDefaultZoom).toContain('Guía rápida');
    expect(labelsTextAtDefaultZoom).toContain('Visión general');
    expect(labelsTextAtDefaultZoom).not.toContain('Nodo Aislado Remoto');

    // Selecting the disconnected node reveals its label immediately
    const isolatedGroup = Array.from(modal.querySelectorAll('.ow-node-group')).find((g) =>
      g.getAttribute('aria-label')?.includes('Nodo Aislado Remoto'),
    ) as SVGGElement;
    expect(isolatedGroup).toBeTruthy();

    isolatedGroup.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();
    const labelsAfterSelect = Array.from(modal.querySelectorAll('.ow-node-label')).map((el) =>
      el.textContent?.trim(),
    );
    expect(labelsAfterSelect).toContain('Nodo Aislado Remoto');

    // Dragging an individual node moves that node's transform without panning the canvas
    const nodeBefore = isolatedGroup.getAttribute('transform');
    const canvasBefore = graphLayer.getAttribute('transform');

    isolatedGroup.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        cancelable: true,
        pointerId: 7,
        clientX: 200,
        clientY: 200,
        pointerType: 'mouse',
        button: 0,
      }),
    );
    stage.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        cancelable: true,
        pointerId: 7,
        clientX: 245,
        clientY: 230,
        pointerType: 'mouse',
        button: 0,
      }),
    );
    fixture.detectChanges();

    expect(isolatedGroup.getAttribute('transform')).not.toBe(nodeBefore);
    expect(graphLayer.getAttribute('transform')).toBe(canvasBefore);

    stage.dispatchEvent(
      new PointerEvent('pointerup', {
        bubbles: true,
        cancelable: true,
        pointerId: 7,
        clientX: 245,
        clientY: 230,
        pointerType: 'mouse',
        button: 0,
      }),
    );
    fixture.detectChanges();
  });
});


