import { CommonModule } from '@angular/common';
import { Component, OnInit, signal, ChangeDetectorRef } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  protected readonly title = signal('juego_ufo_battle_angular');
  isLoggedIn = false;

  constructor(private readonly router: Router, private cd: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.checkAuthStatus();

    window.addEventListener('auth-change', () => {
      this.checkAuthStatus();
    });
  }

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

  checkAuthStatus(): void {
    const token = sessionStorage.getItem('authToken');
    this.isLoggedIn = token != null;
    this.cd.detectChanges();
  }

  logout(): void {
    sessionStorage.removeItem('authToken');
    window.dispatchEvent(new Event('auth-change'));
    this.cd.detectChanges();
  }
}
