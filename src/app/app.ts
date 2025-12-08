import { Component, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('juego_ufo_battle_angular');

  constructor(private readonly router: Router) { }

  goToLogin() {
    this.router.navigate(['/login']);
  }

  gotoRegister() {
    this.router.navigate(['/register']);
  }

  goToPlay() {
    this.router.navigate(['/play']);
  }

  goToPreferences() {
    this.router.navigate(['/preferences']);
  }

  goToRecords() {
    this.router.navigate(['/records']);
  }

  goToHome() {
    this.router.navigate(['/']);
  }
}
