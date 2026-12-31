import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, ViewChild } from '@angular/core';

interface Node { x: number; y: number; vx: number; vy: number; }
interface Pulse { from: Node; to: Node; t: number; }

const LINK_DISTANCE = 170;

/** Réseau animé (points reliés + données qui circulent) affiché dans la bannière d'accueil. */
@Component({
  selector: 'app-network-canvas',
  template: `<canvas #canvas aria-hidden="true"></canvas>`,
  styles: [`
    :host { position: absolute; inset: 0; pointer-events: none; }
    canvas { display: block; width: 100%; height: 100%; }
  `]
})
export class NetworkCanvasComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas') private canvasRef!: ElementRef<HTMLCanvasElement>;

  private ctx: CanvasRenderingContext2D | null = null;
  private nodes: Node[] = [];
  private pulses: Pulse[] = [];
  private width = 0;
  private height = 0;
  private frame = 0;
  private lastTime = 0;
  private resizeObserver?: ResizeObserver;
  private visibilityObserver?: IntersectionObserver;
  private readonly reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(private host: ElementRef<HTMLElement>, private zone: NgZone) {}

  ngAfterViewInit(): void {
    this.ctx = this.canvasRef.nativeElement.getContext('2d');
    if (!this.ctx) return;

    this.zone.runOutsideAngular(() => {
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(this.host.nativeElement);

      if (this.reducedMotion) return; // une image fixe suffit

      // L'animation s'arrête dès que la bannière n'est plus à l'écran.
      this.visibilityObserver = new IntersectionObserver(([entry]) => {
        cancelAnimationFrame(this.frame);
        if (entry.isIntersecting) {
          this.lastTime = performance.now();
          this.frame = requestAnimationFrame(this.tick);
        }
      });
      this.visibilityObserver.observe(this.host.nativeElement);
    });
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.frame);
    this.resizeObserver?.disconnect();
    this.visibilityObserver?.disconnect();
  }

  private resize(): void {
    const { clientWidth, clientHeight } = this.host.nativeElement;
    if (!clientWidth || !clientHeight) return;
    const widthChanged = clientWidth !== this.width;
    this.width = clientWidth;
    this.height = clientHeight;

    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const canvas = this.canvasRef.nativeElement;
    canvas.width = clientWidth * ratio;
    canvas.height = clientHeight * ratio;
    this.ctx?.setTransform(ratio, 0, 0, ratio, 0, 0);

    if (widthChanged) {
      const count = Math.min(64, Math.round((clientWidth * clientHeight) / 14000));
      this.pulses = [];
      this.nodes = Array.from({ length: count }, () => ({
        x: Math.random() * clientWidth,
        y: Math.random() * clientHeight,
        vx: (Math.random() - 0.5) * 22,
        vy: (Math.random() - 0.5) * 22,
      }));
    }
    this.draw();
  }

  private tick = (now: number): void => {
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;

    for (const n of this.nodes) {
      n.x += n.vx * dt;
      n.y += n.vy * dt;
      if ((n.x < 0 && n.vx < 0) || (n.x > this.width && n.vx > 0)) n.vx *= -1;
      if ((n.y < 0 && n.vy < 0) || (n.y > this.height && n.vy > 0)) n.vy *= -1;
    }

    this.pulses = this.pulses.filter(p => (p.t += dt * 0.9) < 1 && this.distance(p.from, p.to) < LINK_DISTANCE);
    if (this.pulses.length < 10 && Math.random() < 0.12) this.addPulse();

    this.draw();
    this.frame = requestAnimationFrame(this.tick);
  };

  private addPulse(): void {
    const from = this.nodes[Math.floor(Math.random() * this.nodes.length)];
    const near = this.nodes.filter(n => n !== from && this.distance(from, n) < LINK_DISTANCE);
    if (near.length) this.pulses.push({ from, to: near[Math.floor(Math.random() * near.length)], t: 0 });
  }

  private distance(a: Node, b: Node): number {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  private draw(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.clearRect(0, 0, this.width, this.height);

    ctx.lineWidth = 1;
    for (let i = 0; i < this.nodes.length; i++) {
      for (let j = i + 1; j < this.nodes.length; j++) {
        const d = this.distance(this.nodes[i], this.nodes[j]);
        if (d >= LINK_DISTANCE) continue;
        ctx.strokeStyle = `rgba(147, 197, 253, ${0.4 * (1 - d / LINK_DISTANCE)})`;
        ctx.beginPath();
        ctx.moveTo(this.nodes[i].x, this.nodes[i].y);
        ctx.lineTo(this.nodes[j].x, this.nodes[j].y);
        ctx.stroke();
      }
    }

    ctx.fillStyle = 'rgba(219, 234, 254, 0.75)';
    for (const n of this.nodes) this.dot(ctx, n.x, n.y, 2);

    for (const p of this.pulses) {
      const x = p.from.x + (p.to.x - p.from.x) * p.t;
      const y = p.from.y + (p.to.y - p.from.y) * p.t;
      ctx.fillStyle = 'rgba(227, 6, 19, 0.35)';
      this.dot(ctx, x, y, 7);
      ctx.fillStyle = '#ff4d58';
      this.dot(ctx, x, y, 3);
    }
  }

  private dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}
