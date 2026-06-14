import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div [class]="classes">
      @if (title) {
        <div class="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <h3 class="text-lg font-semibold text-slate-800 dark:text-slate-100">{{ title }}</h3>
          @if (subtitle) {
            <p class="text-sm text-slate-500 dark:text-slate-400">{{ subtitle }}</p>
          }
        </div>
      }
      <div class="p-6">
        <ng-content></ng-content>
      </div>
      @if (hasFooter) {
        <div class="px-6 py-4 bg-slate-50/50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 rounded-b-2xl">
          <ng-content select="[footer]"></ng-content>
        </div>
      }
    </div>
  `
})
export class CardComponent {
  @Input() title?: string;
  @Input() subtitle?: string;
  @Input() glass = false;
  @Input() hover = true;
  @Input() hasFooter = false;

  get classes(): string {
    const base = 'rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm transition-all duration-300';
    const glassEffect = this.glass ? 'glass' : '';
    const hoverEffect = this.hover ? 'card-hover' : '';
    
    return `${base} ${glassEffect} ${hoverEffect}`;
  }
}
