import { Directive, ElementRef, HostListener, inject, input, Renderer2 } from '@angular/core';

@Directive({
  selector: '[appHighlight]',
  standalone: true,
})
export class HighlightDirective {
  // Accepte une couleur personnalisée ou utilise #fef9c3 par défaut
  appHighlight = input<string | boolean>('#fef9c3');

  private el = inject(ElementRef<HTMLElement>);
  private renderer = inject(Renderer2);
  private previousBg: string | null = null;

  private resolveHoverColor(): string {
    const val = this.appHighlight();
    if (typeof val === 'string' && val.trim().length > 0) {
      return val;
    }
    return '#fef9c3';
  }

  @HostListener('mouseenter')
  onMouseEnter(): void {
    this.previousBg = this.el.nativeElement.style.backgroundColor || null;
    this.renderer.setStyle(this.el.nativeElement, 'background-color', this.resolveHoverColor());
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    if (this.previousBg) {
      this.renderer.setStyle(this.el.nativeElement, 'background-color', this.previousBg);
    } else {
      this.renderer.removeStyle(this.el.nativeElement, 'background-color');
    }
    this.previousBg = null;
  }
}
