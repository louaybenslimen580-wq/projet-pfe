import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-skeleton',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div 
      [class]="classes" 
      [style.width]="width" 
      [style.height]="height"
    ></div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class SkeletonComponent {
  @Input() width = '100%';
  @Input() height = '1rem';
  @Input() variant: 'text' | 'rect' | 'circle' = 'text';

  get classes(): string {
    const base = 'animate-pulse bg-slate-200 dark:bg-slate-700';
    const variants = {
      text: 'rounded',
      rect: 'rounded-lg',
      circle: 'rounded-full'
    };
    return `${base} ${variants[this.variant]}`;
  }
}
