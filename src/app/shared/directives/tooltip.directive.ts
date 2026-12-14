import { Directive, ElementRef, HostListener, inject, input, Renderer2 } from '@angular/core';

@Directive({
  selector: '[appTooltip]',
  standalone: true,
})
export class TooltipDirective {
  appTooltip = input<string>('');

  private el = inject(ElementRef<HTMLElement>);
  private renderer = inject(Renderer2);
  private tooltipSpan: HTMLSpanElement | null = null;

  @HostListener('mouseenter')
  onMouseEnter(): void {
    const text = this.appTooltip()?.trim();
    if (!text || this.tooltipSpan) {
      return;
    }

    const host = this.el.nativeElement;
    if (!host.style.position) {
      this.renderer.setStyle(host, 'position', 'relative');
    }

    const span = this.renderer.createElement('span') as HTMLSpanElement;
    const textNode = this.renderer.createText(text);
    this.renderer.appendChild(span, textNode);

    this.renderer.addClass(span, 'taskflow-tooltip');
    this.renderer.setStyle(span, 'position', 'absolute');
    this.renderer.setStyle(span, 'top', '100%');
    this.renderer.setStyle(span, 'left', '0');
    this.renderer.setStyle(span, 'margin-top', '4px');
    this.renderer.setStyle(span, 'z-index', '40');
    this.renderer.setStyle(span, 'background-color', '#0f172a');
    this.renderer.setStyle(span, 'color', '#ffffff');
    this.renderer.setStyle(span, 'font-size', '11px');
    this.renderer.setStyle(span, 'padding', '4px 8px');
    this.renderer.setStyle(span, 'border-radius', '6px');
    this.renderer.setStyle(span, 'white-space', 'normal');
    this.renderer.setStyle(span, 'max-width', '260px');

    this.renderer.appendChild(host, span);
    this.tooltipSpan = span;
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    if (this.tooltipSpan) {
      this.renderer.removeChild(this.el.nativeElement, this.tooltipSpan);
      this.tooltipSpan = null;
    }
  }
}
