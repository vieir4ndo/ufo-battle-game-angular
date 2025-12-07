import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { NgFor } from '@angular/common';
import { Ufo } from './components/ufo/ufo';
import { environment } from '../../../environment';
import { Missel } from './components/missel/missel';
import { Router } from '@angular/router';
import { Position } from '../../models/position.model';

@Component({
  selector: 'app-game',
  imports: [
    Ufo,
    NgFor,
    Missel
  ],
  templateUrl: './game.html',
  styleUrl: './game.css',
})
export class Game implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild('background', { static: false }) element: any;
  @ViewChild('pausedText', { static: false }) pausedText: any;
  @ViewChild('pauseBtn', { static: false }) pauseBtn: any;
  @ViewChild('playBtn', { static: false }) playBtn: any;
  @ViewChild('timer', { static: false }) timer: any;
  @ViewChild('loginStatus', { static: false }) loginStatus: any;
  @ViewChild('points', { static: false }) pointsElement: any;

  private ufoCount!: number;
  private gameTime!: number;
  private timerIntervalId: any;

  gamePaused: boolean = false;
  ufos: { id: string, top: string, left: string, bottom: string | null, right: string | null, hit: boolean }[] = [];
  hitUfo: boolean = false;

  constructor(private router: Router) { }

  ngOnInit(): void {
    const settings = JSON.parse(localStorage.getItem('ufo_settings') || '{}');
    this.ufoCount = settings.ufoCount || environment.DEFAULT_UFOS;
    this.gameTime = settings.gameTime || environment.DEFAULT_GAME_TIME;

    for (let i = 0; i < this.ufoCount; i++) {
      this.ufos.push({
        id: `ufo-${i}`,
        top: 100 + Math.random() * (window.innerHeight - 100 - 60 - 76.5 - 70) + 'px',
        left: 100 + Math.random() * (window.innerWidth - 60) + 'px',
        bottom: null,
        right: null,
        hit: false
      });
    }
  }

  ngAfterViewInit(): void {
    this.timer.nativeElement.innerHTML = (this.gameTime != undefined) ? Number(this.gameTime) + "s" : "" + environment.DEFAULT_GAME_TIME + "s";
    this.checkLoginStatus();
    this.timerIntervalId = setInterval(() => this.UpdateTimer(), 1000);
  }

  pauseGame() {
    if (this.gamePaused) return;
    this.gamePaused = true;
    this.pausedText.nativeElement.style.display = 'block';
    this.pauseBtn.nativeElement.setAttribute("class", "disabled");
    this.playBtn.nativeElement.setAttribute("class", "");
    clearInterval(this.timerIntervalId);
  }

  resumeGame() {
    if (!this.gamePaused) return;
    this.gamePaused = false;
    this.pausedText.nativeElement.style.display = 'none';
    this.playBtn.nativeElement.setAttribute("class", "disabled")
    this.pauseBtn.nativeElement.setAttribute("class", "");
    this.timerIntervalId = setInterval(() => this.UpdateTimer(), 1000);
  }

  private UpdateTimer() {
    let time = Number(this.timer.nativeElement.innerHTML.replace("s", ""));
    let newTime = time - 1;
    this.timer.nativeElement.innerHTML = (newTime) + "s";

    if (newTime <= 0) {
      this.redirectGameOver(false);
    }
  }

  private checkLoginStatus() {
    const token = sessionStorage.getItem('authToken');
    if (token) {
      this.loginStatus.nativeElement.textContent = 'Logged In';
    } else {
      this.loginStatus.nativeElement.textContent = 'Anonymous User';
    }
  }

  misselLaunched(pos: Position) {
    const missileWidth = 10;
    const missileHeight = 20;
    const missileLeft = pos.left;
    const missileBottom = pos.bottom;

    const hitUfo = this.ufos.find(ufo => {
      if (ufo.hit) return false;

      const ufoLeft = Number(ufo.left.replace('px', ''));
      const ufoBottom = Number(ufo.bottom?.replace('px', '') || 0);
      const ufoWidth = 76.5;

      return (
        missileLeft + missileWidth >= ufoLeft &&
        missileLeft <= ufoLeft + ufoWidth &&
        missileBottom + missileHeight >= ufoBottom
      );
    });

    if (hitUfo) {
      const currentPoints = Number(this.pointsElement.nativeElement.innerHTML);
      this.pointsElement.nativeElement.innerHTML = (currentPoints + environment.POINTS_PER_HIT).toString();

      this.hitUfo = true;
      hitUfo.hit = true;

      setTimeout(() => {
        this.ufos = this.ufos.filter(ufo => !ufo.hit);
        this.hitUfo = false;

        if (this.ufos.length == 0) {
          this.redirectGameOver(true);
        }
      }, 500);
    }
  }

  private redirectGameOver(victory = false) {
    clearInterval(this.timerIntervalId);
    const result = {
      score: this.pointsElement.nativeElement.innerHTML,
      ufoCount: this.ufoCount,
      gameTime: this.gameTime,
      victory: victory
    };
    localStorage.setItem('lastGameResult', JSON.stringify(result));
    this.router.navigate(['/game-finished']);
  }

  onPositionChange(ufoId: string, newPos: Position) {
    const ufo = this.ufos.find(u => u.id === ufoId);
    if (ufo) {
      ufo.top = newPos.top + 'px';
      ufo.left = newPos.left + 'px';
      ufo.bottom = newPos.bottom + 'px';
      ufo.right = newPos.right + 'px';
    }
  }

  onMissedLaunchEvent() {
    const currentPoints = Number(this.pointsElement.nativeElement.innerHTML);
    const newPoints = currentPoints - environment.POINTS_LOST_PER_MISS;
    this.pointsElement.nativeElement.innerHTML = (newPoints >= 0 ? newPoints : 0).toString();
  }

  ngOnDestroy(): void {
    clearInterval(this.timerIntervalId);
  }

}
