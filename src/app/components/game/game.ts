import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { NgFor } from '@angular/common';
import { Ufo } from './components/ufo/ufo';
import { environment } from '../../../environment';
import { Missel } from './components/missel/missel';
import { Router } from '@angular/router';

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
export class Game implements OnInit, AfterViewInit {

  @ViewChild('background', { static: false }) element: any;
  @ViewChild('pausedText', { static: false }) pausedText: any;
  @ViewChild('pauseBtn', { static: false }) pauseBtn: any;
  @ViewChild('playBtn', { static: false }) playBtn: any;
  @ViewChild('timer', { static: false }) timer: any;
  @ViewChild('loginStatus', { static: false }) loginStatus: any;
  ufos: { id: string, top: string, left: string }[] = [];

  private ufoCount!: number;
  private gameTime!: number;
  private timerIntervalId: any;
  gamePaused: boolean = false;

  constructor(private router: Router) { }

  ngOnInit(): void {
    const settings = JSON.parse(localStorage.getItem('ufo_settings') || '{}');
    this.ufoCount = settings.ufoCount || environment.DEFAULT_UFOS;
    this.gameTime = settings.gameTime || environment.DEFAULT_GAME_TIME;

    for (let i = 0; i < this.ufoCount; i++) {
      this.ufos.push({
        id: `ufo-${i}`,
        top: 100 + Math.random() * (window.innerHeight - 100 - 60 - 76.5 - 70) + 'px',
        left: 100 + Math.random() * (window.innerWidth - 60) + 'px'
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
    console.log(time);
    let newTime = time - 1;
    this.timer.nativeElement.innerHTML = (newTime) + "s";

    if (newTime <= 0) {
      clearInterval(this.timerIntervalId);
      this.router.navigate(['/game-finished']);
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
}
