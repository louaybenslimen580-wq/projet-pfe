import { Component, Input, forwardRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NG_VALUE_ACCESSOR, ControlValueAccessor, FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-input',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputComponent),
      multi: true
    }
  ],
  template: `
    <div class="relative w-full group">
      <input
        [id]="id"
        [type]="type"
        [placeholder]="placeholder || ' '"
        [disabled]="disabled"
        [value]="value"
        (input)="onInputChange($event)"
        (blur)="onBlur()"
        class="block w-full px-4 pt-6 pb-2 text-slate-900 bg-slate-50 border-0 border-b-2 border-slate-300 rounded-t-lg focus:ring-0 focus:border-primary-600 dark:text-white dark:bg-slate-800 dark:border-slate-600 dark:focus:border-primary-500 peer transition-all duration-200"
        [class.border-red-500]="error"
      />
      <label
        [for]="id"
        class="absolute text-sm text-slate-500 dark:text-slate-400 duration-300 transform -translate-y-4 scale-75 top-4 z-10 origin-[0] left-4 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4 peer-focus:text-primary-600 dark:peer-focus:text-primary-500 cursor-text"
      >
        {{ label }}
      </label>
      @if (error) {
        <p class="mt-1 text-xs text-red-500 font-medium animate-fade-in">{{ error }}</p>
      }
    </div>
  `
})
export class InputComponent implements ControlValueAccessor {
  @Input() id = `input-${Math.random().toString(36).substr(2, 9)}`;
  @Input() label = '';
  @Input() type = 'text';
  @Input() placeholder = '';
  @Input() error?: string;
  @Input() disabled = false;

  value: any = '';
  onChange: any = () => {};
  onTouched: any = () => {};

  writeValue(value: any): void {
    this.value = value;
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  onInputChange(event: any): void {
    const value = event.target.value;
    this.value = value;
    this.onChange(value);
  }

  onBlur(): void {
    this.onTouched();
  }
}
