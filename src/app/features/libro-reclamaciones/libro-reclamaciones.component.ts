import { Component, ElementRef, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SITE_EMAIL, SITE_LEGAL } from '../../core/seo/site.config';

type Kind = 'reclamo' | 'queja';
type Good = 'servicio' | 'producto';

interface Claim {
  nombre: string;
  docTipo: string;
  docNumero: string;
  domicilio: string;
  telefono: string;
  correo: string;
  apoderado: string;
  bien: Good;
  monto: string;
  descripcion: string;
  tipo: Kind;
  detalle: string;
  pedido: string;
  acepto: boolean;
}

const EMPTY: Claim = {
  nombre: '', docTipo: 'DNI', docNumero: '', domicilio: '', telefono: '', correo: '', apoderado: '',
  bien: 'servicio', monto: '', descripcion: '', tipo: 'reclamo', detalle: '', pedido: '', acepto: false
};

/**
 * Libro de Reclamaciones virtual (Código de Protección y Defensa del Consumidor, Ley 29571,
 * y su reglamento). El sitio no tiene servidor: la hoja se envía por correo desde el equipo
 * del consumidor y queda en pantalla para imprimir o guardar como PDF.
 */
@Component({
  selector: 'app-libro-reclamaciones',
  standalone: true,
  imports: [FormsModule, RouterModule],
  templateUrl: './libro-reclamaciones.component.html',
  styleUrl: './libro-reclamaciones.component.css'
})
export class LibroReclamacionesComponent {
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
  private readonly platformId = inject(PLATFORM_ID);

  readonly email = SITE_EMAIL;
  readonly legal = SITE_LEGAL;
  readonly docTypes = ['DNI', 'Carné de extranjería', 'Pasaporte', 'RUC'];

  claim: Claim = { ...EMPTY };
  tried = false;

  /** Hoja ya registrada: número, fecha y copia de los datos */
  readonly sheet = signal<{ number: string; date: string; data: Claim } | null>(null);

  get errors(): Record<string, string> {
    const c = this.claim;
    const e: Record<string, string> = {};
    if (c.nombre.trim().length < 3) e['nombre'] = 'Escribe tu nombre completo.';
    if (c.docNumero.trim().length < 6) e['docNumero'] = 'Escribe el número de tu documento.';
    if (c.domicilio.trim().length < 5) e['domicilio'] = 'Escribe tu domicilio.';
    if (!/^[+\d\s-]{7,}$/.test(c.telefono.trim())) e['telefono'] = 'Escribe un teléfono válido.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.correo.trim())) e['correo'] = 'Escribe un correo válido: ahí recibes la respuesta.';
    if (c.descripcion.trim().length < 3) e['descripcion'] = 'Cuéntame qué servicio o producto contrataste.';
    if (c.detalle.trim().length < 10) e['detalle'] = 'Cuéntame qué pasó.';
    if (c.pedido.trim().length < 5) e['pedido'] = 'Cuéntame qué solución esperas.';
    if (!c.acepto) e['acepto'] = 'Confirma que los datos son correctos.';
    return e;
  }

  show(field: string): string {
    return this.tried ? this.errors[field] ?? '' : '';
  }

  submit() {
    this.tried = true;
    const errors = Object.keys(this.errors);
    if (errors.length) {
      this.host.nativeElement.querySelector<HTMLElement>(`[name="${errors[0]}"]`)?.focus();
      return;
    }

    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const number = `NW-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
    const date = now.toLocaleString('es-PE', { timeZone: 'America/Lima', dateStyle: 'long', timeStyle: 'short' });
    this.sheet.set({ number, date, data: { ...this.claim } });

    if (isPlatformBrowser(this.platformId)) {
      window.location.href = this.mailto();
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }

  /** Correo con la hoja completa, a NeoWeb y con copia al consumidor */
  mailto(): string {
    const s = this.sheet();
    if (!s) return '';
    const d = s.data;
    const lines = [
      `HOJA DE RECLAMACIÓN N° ${s.number}`,
      `Fecha: ${s.date}`,
      `Proveedor: ${this.legal.tradeName}, ${this.legal.holder}${this.legal.ruc ? `, RUC ${this.legal.ruc}` : ''}, ${this.legal.city}`,
      '',
      '1. CONSUMIDOR',
      `Nombre: ${d.nombre}`,
      `${d.docTipo}: ${d.docNumero}`,
      `Domicilio: ${d.domicilio}`,
      `Teléfono: ${d.telefono}`,
      `Correo: ${d.correo}`,
      d.apoderado ? `Padre, madre o apoderado: ${d.apoderado}` : '',
      '',
      '2. BIEN CONTRATADO',
      `Tipo: ${d.bien}`,
      d.monto ? `Monto: S/ ${d.monto}` : 'Monto: no indicado',
      `Descripción: ${d.descripcion}`,
      '',
      `3. ${d.tipo.toUpperCase()}`,
      `Detalle: ${d.detalle}`,
      `Pedido: ${d.pedido}`
    ].filter((line, i, all) => line !== '' || all[i - 1] !== '');
    const subject = `Libro de Reclamaciones - ${d.tipo} ${s.number}`;
    return `mailto:${this.email}?cc=${encodeURIComponent(d.correo)}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
  }

  print() {
    if (isPlatformBrowser(this.platformId)) window.print();
  }

  reset() {
    this.claim = { ...EMPTY };
    this.tried = false;
    this.sheet.set(null);
  }
}
