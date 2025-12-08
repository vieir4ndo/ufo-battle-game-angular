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

  constructor(private http: HttpClient, private router: Router, private cd: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.storeResults();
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

  async storeResults(): Promise<void> {
    const gameResultJSON = localStorage.getItem('lastGameResult');
    if (!gameResultJSON) {
      this.status = 'No hay resultados de juego para guardar.';
      return;
    }

    const gameResult: GameResult = JSON.parse(gameResultJSON);
    this.title = gameResult.victory ? '¡Victoria!' : 'Game Over';

    const token = sessionStorage.getItem('authToken');
    this.finalScore = this.calculateFinalScore(gameResult);

    if (!token) {
      this.status = `Su puntuación fue de ${this.finalScore} puntos. Inicie sesión para guardar sus puntos!`;
      return;
    }

    this.status = 'Guardando su puntuación...';

    try {
      const body = new HttpParams()
        .set('punctuation', this.finalScore.toString())
        .set('ufos', (gameResult.ufoCount || environment.DEFAULT_UFOS).toString())
        .set('disposedTime', (gameResult.gameTime || environment.DEFAULT_GAME_TIME).toString());

      const headers = new HttpHeaders({
        'Authorization': token,
        'Content-Type': 'application/x-www-form-urlencoded'
      });

      await this.http.post(`/api/records`, body.toString(),
        { headers, observe: 'response' })
        .subscribe({
          next: (response) => {
            this.status = `Su puntuación final fue de ${this.finalScore} puntos.`;
            if (response.status === 201) {
              this.status += ` ¡Puntuación guardada con éxito!`;
            }
            else if (response.status === 401) {
              this.status += ' Error al guardar puntuación: Sesión expirada. Inicie sesión de nuevo.';
              sessionStorage.removeItem('authToken');
              window.dispatchEvent(new Event('auth-change'));
            }
            else {
              this.status += ` Error al guardar puntuación: ${response.status}`;

            }
            this.cd.detectChanges();
          },
          error: (err) => {
            this.status = 'Erro de conexão.';
            this.cd.detectChanges();
          }
        });
    } catch (error) {
      this.status = 'Error de conexión. No se pudo guardar la puntuación.';
    } finally {
      localStorage.removeItem('lastGameResult');
    }
  }

  restartGame(): void {
    this.router.navigateByUrl('/play');
  }
}