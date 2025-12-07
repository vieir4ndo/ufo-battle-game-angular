import { AfterViewInit, Component, Input, ViewChild, Output, EventEmitter, OnDestroy } from '@angular/core';
import { environment } from '../../../../../environment';
import { Position } from '../../../../models/position.model';

@Component({
  selector: 'app-ufo',
  imports: [],
  templateUrl: './ufo.html',
  styleUrl: './ufo.css',
})
export class Ufo implements AfterViewInit, OnDestroy {
  @Input() top: string = '0px';
  @Input() left: string = '0px';
  @Input() id: string = '';
  @Input() gamePaused: boolean = false;
  @Input() hit: boolean = false;
  @ViewChild('ufoElement', { static: false }) element: any;
  @Output() positionChange: EventEmitter<{ id: string, position: Position }> = new EventEmitter<{ id: string, position: Position }>();

  private ufoIntervalId: any;
  private direction: number = 1;
  private ufo_hstep: number = environment.ufo_hstep;

  ngAfterViewInit(): void {
    this.ufoIntervalId = setInterval(() => {
      this.moveUFOs();
    }, 25);
  }

  private moveUFOs(): void {
    if (this.hit) {
      this.element.nativeElement.setAttribute('src', '/assets/imgs/explosion.gif');
      clearInterval(this.ufoIntervalId);
      return;
    };

    if (this.gamePaused) return;

    const el = this.element.nativeElement;

    const Rlimit = window.innerWidth;

    let hpos_ufo = parseInt(el.style.left || '0', 10);
    const width_ufo = el.offsetWidth;

    let step = this.direction === 1 ? this.ufo_hstep : -this.ufo_hstep;

    if (hpos_ufo + width_ufo >= Rlimit) {
      this.direction = -1;
      step = -this.ufo_hstep;
    }

    if (hpos_ufo <= 0) {
      this.direction = 1;
      step = this.ufo_hstep;
    }

    el.style.left = (hpos_ufo + step) + 'px';
    this.emitPosition();
  }


  private emitPosition() {
    const el = this.element.nativeElement;
    const pos: Position = {
      top: el.offsetTop,
      bottom: window.innerHeight - (el.offsetTop + el.offsetHeight),
      left: el.offsetLeft,
      right: window.innerWidth - (el.offsetLeft + el.offsetWidth)
    };
    this.positionChange.emit({ id: this.id, position: pos });
  }

  ngOnDestroy(): void {
    clearInterval(this.ufoIntervalId);
  }
}

