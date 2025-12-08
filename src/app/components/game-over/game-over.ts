import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../../environment';
import { GameResult } from '../../models/game.result.model';

@Component({
  selector: 'app-game-over',
  imports: [CommonModule],
  templateUrl: './game-over.html',
  styleUrl: './game-over.css',
})
export class GameOver implements OnInit {
  title = 'Game Over';
  status = '';
  finalScore: number | null = null;
  isLoggedIn: boolean = false;
  gameResult: GameResult | null = null;
  savingInProgress: boolean = false;
  savedSuccessfully: boolean = false;

  constructor(private http: HttpClient, private router: Router, private cd: ChangeDetectorRef) { }

  ngOnInit(): void {
    const gameResultJSON = localStorage.getItem('lastGameResult');
    if (!gameResultJSON) {
      this.status = 'No hay resultados de juego para mostrar.';
      return;
    }

    this.gameResult = JSON.parse(gameResultJSON);
    const gr = this.gameResult as GameResult;
    this.title = gr.victory ? '¡Victoria!' : 'Game Over';
    this.finalScore = this.calculateFinalScore(gr);

    const token = sessionStorage.getItem('authToken');
    this.isLoggedIn = !!token;

    if (!this.isLoggedIn) {
      this.status = `Su puntuación fue de ${this.finalScore} puntos. Inicie sesión para guardar sus puntos.`;
    } else {
      this.status = `Su puntuación fue de ${this.finalScore} puntos. Puede guardar su puntuación si lo desea.`;
    }
  }

  calculateFinalScore(gameResult: GameResult): number {
    let divisor = 1;

    switch (gameResult.gameTime) {
      case 60:
        divisor = 1;
        break;
      case 120:
        divisor = 2;
        break;
      case 180:
        divisor = 3;
        break;
      default:
        divisor = 1;
    }

    let points = gameResult.score / divisor;
    const extraUfos = Math.max(0, gameResult.ufoCount - 1);
    const penalty = extraUfos * 50;
    points -= penalty;

    return Math.round(Math.max(0, points));
  }

  saveResults(): void {
    if (!this.gameResult || this.finalScore == null) return;

    const token = sessionStorage.getItem('authToken');
    if (!token) {
      this.status = 'No está autenticado. Inicie sesión para guardar la puntuación.';
      return;
    }

    this.savingInProgress = true;
    this.status = 'Guardando su puntuación...';
    this.cd.detectChanges();

    const body = new HttpParams()
      .set('punctuation', this.finalScore.toString())
      .set('ufos', (this.gameResult.ufoCount || environment.DEFAULT_UFOS).toString())
      .set('disposedTime', (this.gameResult.gameTime || environment.DEFAULT_GAME_TIME).toString());

    const headers = new HttpHeaders({
      'Authorization': token,
      'Content-Type': 'application/x-www-form-urlencoded'
    });

    this.http.post(`/api/records`, body.toString(), { headers, observe: 'response' })
      .subscribe({
        next: (response) => {
          if (response.status === 201) {
            this.status = `¡Puntuación guardada con éxito! Su puntuación final fue de ${this.finalScore} puntos.`;
            this.savedSuccessfully = true;
            localStorage.removeItem('lastGameResult');
          } else if (response.status === 401) {
            this.status = 'Error al guardar puntuación: sesión expirada. Inicie sesión de nuevo.';
            sessionStorage.removeItem('authToken');
            window.dispatchEvent(new Event('auth-change'));
          } else {
            this.status = `Error al guardar puntuación: ${response.status}`;
          }
          this.savingInProgress = false;
          this.cd.detectChanges();
        },
        error: (err) => {
          this.status = 'Error de conexión.';
          this.savingInProgress = false;
          this.cd.detectChanges();
        }
      });
  }

  restartGame(): void {
    this.router.navigateByUrl('/play');
  }
}