import { Directive, HostBinding, input } from '@angular/core';

@Directive({
  selector: '[appOverdue]',
  standalone: true,
})
export class OverdueDirective {
  dueDate = input<string | Date | null | undefined>(undefined);
  done = input<boolean>(false);

  @HostBinding('class')
  get overdueClasses(): string {
    const rawDate = this.dueDate();
    if (!rawDate || this.done()) {
      return '';
    }

    const parsed = rawDate instanceof Date ? rawDate : new Date(rawDate);
    const time = parsed.getTime();
    if (Number.isNaN(time)) {
      return '';
    }

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    return time < todayStart.getTime() ? 'border-red-500 bg-red-50' : '';
  }
}
