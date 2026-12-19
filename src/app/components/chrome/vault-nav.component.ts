import { ChangeDetectionStrategy, Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { IconComponent } from './icon.component';
import { I18nService } from '../../services/i18n.service';
import { ThemeService } from '../../services/theme.service';
import { UiKey } from '../../i18n/ui-strings';

const VAULT = 'https://doctrinal.whiteweb.mx/';

interface VaultView { id: string; href: string; icon: string; label: UiKey; current?: boolean }

/** Mismo orden que el menú principal del Vault. */
const VIEWS: VaultView[] = [
  { id: 'docs', href: 'https://unidad.whiteweb.mx/', icon: 'vaultDocs', label: 'vaultDocs' },
  { id: 'timeline', href: 'https://timeline.whiteweb.mx/', icon: 'vaultTimeline', label: 'vaultTimeline', current: true },
  { id: 'arbol', href: VAULT + 'recursos/diagramas/arbol-web/index.html', icon: 'vaultTree', label: 'vaultTree' },
  { id: 'tabla', href: VAULT + 'recursos/diagramas/tabla-inspiracion/index.html', icon: 'vaultTable', label: 'vaultTable' },
  { id: 'libros', href: VAULT + 'recursos/diagramas/libros-biblia/index.html', icon: 'vaultBooks', label: 'vaultBooks' },
];

/**
 * Navegación del Vault: «Inicio» regresa al menú principal del Vault y la flecha
 * abre un menú para saltar a las demás vistas. Solo navegación, sin estado compartido.
 * Es la versión Angular de recursos/compartido/nav-vault.js del repositorio
 * unidad-doctrinal-vault: mismos textos, iconos y colores. Si se cambia uno, se cambia el otro.
 */
@Component({
  selector: 'tl-vault-nav',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.tema]': "theme.dark() ? 'oscuro' : 'claro'",
    '(keydown)': 'onKey($event)',
    '(document:pointerdown)': 'onOutside($event)',
  },
  template: `
    <div class="grupo">
      <a class="inicio" [href]="home" [title]="i18n.t('vaultHomeTitle')" [attr.aria-label]="i18n.t('vaultHomeTitle')">
        <tl-icon name="back" /><span class="rotulo">{{ i18n.t('vaultHome') }}</span>
      </a>
      <button #toggle type="button" class="abrir" aria-haspopup="menu" [attr.aria-expanded]="open()"
              [title]="i18n.t('vaultSwitch')" [attr.aria-label]="i18n.t('vaultSwitch')" (click)="setOpen(!open())">
        <tl-icon name="chevronDown" />
      </button>
    </div>
    @if (open()) {
      <div #menu class="menu" role="menu" [attr.aria-label]="i18n.t('vaultSwitch')">
        <div class="titulo">{{ i18n.t('vaultGoTo') }}</div>
        <a role="menuitem" [href]="home"><tl-icon name="vaultMenu" /><span>{{ i18n.t('vaultMenu') }}</span></a>
        <div class="separador" role="separator"></div>
        @for (v of views; track v.id) {
          @if (v.current) {
            <a role="menuitem" class="activa" aria-current="page" [href]="v.href" (click)="$event.preventDefault(); setOpen(false)">
              <tl-icon [name]="v.icon" /><span>{{ i18n.t(v.label) }}</span>
              <span class="oculto"> {{ i18n.t('vaultCurrent') }}</span>
            </a>
          } @else {
            <a role="menuitem" [href]="v.href"><tl-icon [name]="v.icon" /><span>{{ i18n.t(v.label) }}</span></a>
          }
        }
      </div>
    }
  `,
  styles: [`
    :host { display: inline-flex; position: relative; flex: 0 0 auto; vertical-align: middle;
      --nv-fondo: #131a25; --nv-fondo-hover: #1a2331; --nv-borde: #2c3a4c; --nv-texto: #e7eef8;
      --nv-tenue: #8d9db2; --nv-acento: #58a6ff; --nv-acento-suave: rgba(88,166,255,.16);
      --nv-sombra: 0 14px 34px rgba(0,0,0,.45); --nv-alto: 42px;
      font: 500 13px/1.2 "Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif; }
    :host([tema="claro"]) { --nv-fondo: #ffffff; --nv-fondo-hover: #f1f4f9; --nv-borde: #cfd8e3;
      --nv-texto: #1b2533; --nv-tenue: #5a6a80; --nv-acento: #1f6feb; --nv-acento-suave: rgba(31,111,235,.12);
      --nv-sombra: 0 14px 34px rgba(20,32,50,.18); }
    * { box-sizing: border-box; }
    tl-icon { width: 16px; height: 16px; }
    .grupo { display: inline-flex; align-items: stretch; height: var(--nv-alto); border: 1px solid var(--nv-borde);
      border-radius: 10px; background: var(--nv-fondo); color: var(--nv-texto); }
    /* En el timeline el botón usa el vidrio de su barra para quedar discreto junto al título. */
    .grupo { border-color: var(--glass-line); border-radius: var(--radius-pill); background: var(--glass); color: var(--ink);
      -webkit-backdrop-filter: blur(16px) saturate(1.25); backdrop-filter: blur(16px) saturate(1.25);
      box-shadow: 0 6px 24px rgba(0, 0, 0, .14); }
    .inicio { border-radius: var(--radius-pill) 0 0 var(--radius-pill); }
    .abrir { border-left-color: var(--glass-line); border-radius: 0 var(--radius-pill) var(--radius-pill) 0; }
    .inicio, .abrir { display: inline-flex; align-items: center; gap: 7px; margin: 0; border: 0; background: none;
      color: inherit; font: inherit; cursor: pointer; text-decoration: none; }
    .inicio { padding: 0 11px 0 10px; border-radius: 9px 0 0 9px; white-space: nowrap; }
    .abrir { padding: 0 8px; border-left: 1px solid var(--nv-borde); border-radius: 0 9px 9px 0; }
    .abrir tl-icon { width: 14px; height: 14px; transition: transform .15s ease; }
    .abrir[aria-expanded="true"] tl-icon { transform: rotate(180deg); }
    .inicio:hover, .abrir:hover, .abrir[aria-expanded="true"] { background: var(--nv-acento-suave); color: var(--nv-acento); }
    .inicio:focus-visible, .abrir:focus-visible, .menu a:focus-visible { outline: 2px solid var(--nv-acento); outline-offset: 2px; }
    .menu { position: absolute; top: calc(100% + 6px); left: 0; z-index: 1000; min-width: 250px; padding: 6px;
      border: 1px solid var(--nv-borde); border-radius: 12px; background: var(--nv-fondo); color: var(--nv-texto);
      box-shadow: var(--nv-sombra); }
    .titulo { padding: 6px 10px 4px; font-size: 11px; font-weight: 600; letter-spacing: .08em;
      text-transform: uppercase; color: var(--nv-tenue); }
    .menu a { display: flex; align-items: center; gap: 10px; padding: 8px 10px; border-radius: 8px;
      color: inherit; text-decoration: none; white-space: nowrap; }
    .menu a:hover { background: var(--nv-fondo-hover); color: var(--nv-acento); }
    .menu a.activa { background: var(--nv-acento-suave); color: var(--nv-acento); font-weight: 600; cursor: default; }
    .separador { height: 1px; margin: 5px 4px; background: var(--nv-borde); }
    .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
    @media (max-width: 640px) { .inicio .rotulo { display: none; } .inicio { padding: 0 9px; } }
  `],
})
export class VaultNavComponent {
  readonly i18n = inject(I18nService);
  readonly theme = inject(ThemeService);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private toggleBtn = viewChild<ElementRef<HTMLButtonElement>>('toggle');
  private menu = viewChild<ElementRef<HTMLElement>>('menu');

  readonly home = VAULT;
  readonly views = VIEWS;
  readonly open = signal(false);

  setOpen(value: boolean): void {
    this.open.set(value);
    if (value) setTimeout(() => this.links()[0]?.focus({ preventScroll: true }));
  }

  /** Las teclas dentro del control no llegan a los atajos del escenario. */
  onKey(e: KeyboardEvent): void {
    e.stopPropagation();
    if (!this.open()) return;
    if (e.key === 'Escape') {
      this.setOpen(false);
      this.toggleBtn()?.nativeElement.focus();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const links = this.links();
      let i = links.indexOf(document.activeElement as HTMLAnchorElement);
      i = e.key === 'ArrowDown' ? (i + 1) % links.length : i <= 0 ? links.length - 1 : i - 1;
      links[i]?.focus();
    }
  }

  onOutside(e: Event): void {
    if (this.open() && !this.host.nativeElement.contains(e.target as Node)) this.open.set(false);
  }

  private links(): HTMLAnchorElement[] {
    return Array.from(this.menu()?.nativeElement.querySelectorAll('a') ?? []);
  }
}
