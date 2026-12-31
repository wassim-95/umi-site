import { Directive, ElementRef, HostBinding, OnDestroy, OnInit } from '@angular/core';

@Directive({
  selector: '[appRevealOnScroll]'
})
export class RevealOnScrollDirective implements OnInit, OnDestroy {
  @HostBinding('class.opacity-0') opacity0 = true;
  // styles.css met en pause les animations .stagger et .timeline tant que cette classe est présente.
  @HostBinding('class.translate-y-4') translateY = true;
  @HostBinding('class.transition') transition = true;
  @HostBinding('class.duration-700') duration = true;

  private observer?: IntersectionObserver;

  constructor(private el: ElementRef) {}

  ngOnInit(): void {
    this.observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          this.opacity0 = false;
          this.translateY = false;
          this.observer?.unobserve(this.el.nativeElement);
        }
      });
    }, {
      // Un seuil en % laisserait les sections plus hautes que l'écran invisibles sur mobile.
      threshold: 0,
      rootMargin: '0px 0px -60px 0px'
    });

    this.observer.observe(this.el.nativeElement);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
