import { ChangeDetectorRef, Component, HostListener, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { MisselModel, Missile } from './missile/missile';
import { UfoModel } from './ufo/ufo';

@Component({
  selector: 'app-game',
  templateUrl: './game.html',
  imports: [
    Missile
  ],
  styleUrl: './game.css',
})
export class Game implements OnInit, OnDestroy {
  score = 0;
  ufos: UfoModel[] = [];
  ufo_hstep = 5;
  time = 60; // Default game time
  gamePaused = false;
  alreadyLaunched = false;
  missile : MisselModel = {
    left : 300,
    bottom : 10,
    height : 70,
    width: 100
  };

  private pid: any;
  private ufoIntervalId: any;
  private timerIntervalId: any;
  private keysPressed: { [key: string]: boolean } = {};
  private settings: any;

  constructor(private router: Router,
    private cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.settings = JSON.parse(localStorage.getItem('ufo_settings') || '{}');
    const ufoCount = this.settings.ufoCount || 10;
    this.time = this.settings.gameTime || 60;

    this.setupGame(ufoCount);

    this.timerIntervalId = setInterval(() => this.updateTimer(), 1000);
    this.ufoIntervalId = setInterval(() => this.moveUFOs(), 25);
  }

  ngOnDestroy(): void {
    clearInterval(this.pid);
    clearInterval(this.ufoIntervalId);
    clearInterval(this.timerIntervalId);
  }

  setupGame(ufoCount: number): void {
    const navHeight = 76; // Height of the fixed navbar
    const gameContainerWidth = window.innerWidth;
    const gameContainerHeight = window.innerHeight - navHeight;

    for (let i = 0; i < ufoCount; i++) {
      const ufo : UfoModel = {
        left: Math.random() * (gameContainerWidth - 60),
        bottom: 100 + Math.random() * (gameContainerHeight - 100 - 60 - navHeight),
        direction: Math.random() < 0.5 ? 1 : -1,
        width: 100,
        hit: false,
        src : 'assets/imgs/ufo.png',
        display: 'block'
      };
      this.ufos.push(ufo);
    }

    this.missile.left = gameContainerWidth / 2 - this.missile.width / 2;
  }

  pauseGame(): void {
    if (this.gamePaused) return;
    this.gamePaused = true;
  }

  resumeGame(): void {
    if (!this.gamePaused) return;
    this.gamePaused = false;
  }

  updateTimer(): void {
    if (this.gamePaused) return;
    this.time--;
    if (this.time <= 0) {
      this.gameOver();
    }
    this.cd.detectChanges();
  }

  gameOver(victory = false): void {
    this.gamePaused = true;
    clearInterval(this.ufoIntervalId);
    clearInterval(this.timerIntervalId);
    const result = {
      score: this.score,
      ufoCount: this.settings.ufoCount,
      gameTime: this.settings.gameTime,
      victory: victory
    };
    localStorage.setItem('lastGameResult', JSON.stringify(result));
    this.router.navigate(['/game-over']); // Assuming you have a route for this
  }

  moveUFOs(): void {
    if (this.gamePaused) return;
    const Rlimit = window.innerWidth;
    this.ufos.forEach(ufo => {
      if (ufo.hit) return;

      let step = (ufo.direction === 1) ? this.ufo_hstep : -this.ufo_hstep;

      if (ufo.left + ufo.width >= Rlimit) {
        ufo.direction = -1;
        step = -this.ufo_hstep;
      }
      if (ufo.left <= 0) {
        ufo.direction = 1;
        step = this.ufo_hstep;
      }
      ufo.left += step;
    });
  }

  pullTrigger(): void {
    if (this.alreadyLaunched || this.gamePaused) return;
    this.alreadyLaunched = true;
    this.pid = setInterval(() => this.launch(), 15);
  }

  private checkforaHit(): UfoModel | null {
    for (const ufo of this.ufos) {
      if (ufo.hit) continue;

      if ((this.missile.left + this.missile.width >= ufo.left) &&
        (this.missile.left <= ufo.left + ufo.width) &&
        (this.missile.bottom + this.missile.height >= ufo.bottom)) {
        return ufo;
      }
    }
    return null;
  }

  private launch(): void {
    if (this.gamePaused) return;

    const navHeight = 76;
    const uLimit = window.innerHeight - navHeight;
    const vstep = 15;

    const hitUfo = this.checkforaHit();
    if (hitUfo) {
      hitUfo.src = 'assets/imgs/explosion.gif';
      hitUfo.hit = true;
      setTimeout(() => {
        hitUfo.display = 'none';
      }, 500);

      clearInterval(this.pid);
      this.score += 100;
      this.missile.bottom = 10;
      this.alreadyLaunched = false;

      const allUfosDestroyed = this.ufos.every(u => u.hit);
      if (allUfosDestroyed) {
        this.gameOver(true);
      }
      return;
    }

    if (this.missile.bottom + this.missile.height >= uLimit) {
      clearInterval(this.pid);
      this.missile.bottom = 10;
      this.alreadyLaunched = false;
      this.score = Math.max(0, this.score - 25);
      return;
    }

    this.missile.bottom += vstep;
  }

  @HostListener('window:keydown', ['$event'])
  @HostListener('window:keyup', ['$event'])
  keyboardController(theEvent: KeyboardEvent) {
    this.keysPressed[theEvent.key] = theEvent.type === 'keydown';
    if (theEvent.key === ' ' && theEvent.type === 'keydown') {
      this.pullTrigger();
    }
  }

  backBtn(){
    this.router.navigate([""]);
  }
}
