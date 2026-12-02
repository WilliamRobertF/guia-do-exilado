import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { ConfigService } from '../core/config.service';
import { TPipe } from '../core/i18n/i18n';
import type { OverlayKind } from '../core/models';
import { IconComponent } from './icon.component';

/**
 * Size of one overlay, shown in that overlay's own settings screen (100% = automatic by resolution).
 * The general size in Settings → Overlays writes the same value to every overlay.
 */
@Component({
  selector: 'app-overlay-size',
  imports: [TPipe, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // The host is the row itself: the global .set-row border/:last-child rules then work like on any other row.
  host: { class: 'set-row' },
  template: `
    <div class="set-label">
      <span class="t">{{ label() | t }}</span>
    </div>
    <div class="set-ctrl">
      <input type="range" min="0.6" max="1.6" step="0.05" [value]="value()" (change)="set($any($event.target).value)" />
      <span class="val">{{ (value() * 100).toFixed(0) }}%</span>
      <button class="icon-btn" [title]="'set.reset' | t" (click)="set(1)"><app-icon name="reset" [size]="17" /></button>
    </div>
  `,
})
export class OverlaySizeComponent {
  private cfg = inject(ConfigService);
  readonly kind = input.required<OverlayKind>();
  readonly label = input.required<string>();

  protected value(): number {
    const hud = this.cfg.config().hud;
    // Before v9 the HUD size lived in hud.scale (today it is the general size).
    return hud.scales?.[this.kind()] ?? (this.kind() === 'hud' ? hud.scale : 1);
  }

  protected set(value: number | string): void {
    const n = Math.max(0.6, Math.min(1.6, Number(value) || 1));
    this.cfg.patch('hud', { scales: { ...this.cfg.config().hud.scales, [this.kind()]: n } });
  }
}
