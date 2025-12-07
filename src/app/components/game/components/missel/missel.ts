import { Component, EventEmitter, Input, OnDestroy, OnInit, output, Output, ViewChild } from '@angular/core';
import { environment } from '../../../../../environment';
import { Position } from '../../../../models/position.model';

@Component({
  selector: 'app-missel',
  imports: [],
  templateUrl: './missel.html',
  styleUrl: './missel.css',
})
export class Missel implements OnInit, OnDestroy {

  @Input() gamePaused: boolean = false;
  @Input() hitUfo: boolean = false;
  @Output() positionChange: EventEmitter<Position> = new EventEmitter<Position>();
  @Output() missedLaunchEvent: EventEmitter<void> = new EventEmitter<void>();
  @ViewChild('missel', { static: false }) element: any;

  private keysPressed: { [key: string]: boolean } = {};
  private pid: any;
  private hstep: number = environment.missel_hstep;
  private alreadyLaunched: boolean = false;

  ngOnInit(): void {
    document.addEventListener('keydown', this.keyboardController.bind(this));
    document.addEventListener('keyup', this.keyboardController.bind(this));
    setInterval(() => this.handlePlayerActions(), 15);
  }

  private handlePlayerActions(): void {
    if (this.gamePaused) return;
    if (this.keysPressed['ArrowRight']) {
      this.moveMissileRight();
    }
    if (this.keysPressed['ArrowLeft']) {
      this.moveMissileLeft();
    }
  }

  private keyboardController(theEvent: KeyboardEvent) {
    this.keysPressed[theEvent.key] = theEvent.type === 'keydown';
    if (theEvent.key === ' ' && theEvent.type === 'keydown') {
      this.pullTrigger();
    }
  }

  private pullTrigger() {
    if (this.alreadyLaunched)
      return;
    this.pid = setInterval(() => this.moveMissileUp(), 15);
    this.alreadyLaunched = true;
  }

  private moveMissileRight() {

    if (this.gamePaused) return;
    if (this.alreadyLaunched) return;

    const rLimit = window.innerWidth;
    const el = this.element.nativeElement;

    if (!el.style.left) el.style.left = '300px';
    if (!el.style.width) el.style.width = el.offsetWidth + 'px';

    let hpos_m = parseInt(el.style.left);
    const misWidth = parseInt(el.style.width);

    let newLeft = hpos_m + this.hstep;
    if (newLeft + misWidth > rLimit) newLeft = rLimit - misWidth;

    el.style.left = newLeft + 'px';
  }

  private moveMissileLeft() {
    if (this.gamePaused) return;
    if (this.alreadyLaunched) return;

    const el = this.element.nativeElement;

    if (!el.style.left) el.style.left = '300px';
    if (!el.style.width) el.style.width = el.offsetWidth + 'px';

    let hpos_m = parseInt(el.style.left);
    const misWidth = parseInt(el.style.width);

    let newLeft = hpos_m - this.hstep;
    if (newLeft < 0) newLeft = 0;

    el.style.left = newLeft + 'px';
  }

  moveMissileUp() {
    if (this.gamePaused) return;
    const el = this.element.nativeElement;

    if (!el.style.top) el.style.top = (window.innerHeight - 80) + 'px';
    if (!el.style.height) el.style.height = el.offsetHeight + 'px';

    let vpos_m = parseInt(el.style.top);

    let newTop = vpos_m - this.hstep;
    if (newTop < 0) newTop = 0;

    if (newTop == 0) {
      this.missedLaunchEvent.emit();
      this.resetMissile();
      return;
    }

    if (this.hitUfo) {
      this.resetMissile();
      return;
    }

    el.style.top = newTop + 'px';
    this.emitPosition();
  }

  private resetMissile() {
    const el = this.element.nativeElement;
    clearInterval(this.pid);
    this.alreadyLaunched = false;
    el.style.top = null;
    el.style.bottom = '10px';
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
    this.positionChange.emit(pos);
  }

  ngOnDestroy(): void {
    document.removeEventListener('keydown', this.keyboardController.bind(this));
    document.removeEventListener('keyup', this.keyboardController.bind(this));
    clearInterval(this.pid);
  }
}
