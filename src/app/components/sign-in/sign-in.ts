import { ChangeDetectorRef, Component, ViewEncapsulation } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { Router } from '@angular/router';

@Component({
  selector: 'app-sign-in',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './sign-in.html',
  styleUrls: ['./sign-in.css'],
  encapsulation: ViewEncapsulation.None
})
export class SignIn {

  constructor(private readonly http: HttpClient,
    private readonly cd: ChangeDetectorRef,
    private readonly router: Router
  ) { }

  username = '';
  password = '';
  status = '';
  loginInProgress = false;
  isLoggedIn = false;

  loginUser(): void {
    if (!this.username || !this.password) {
      this.status = 'Por favor, rellene todos los campos.';
      return;
    }

    this.status = 'Iniciando sesión...';
    this.loginInProgress = true;

    const params = new HttpParams()
      .set('username', this.username)
      .set('password', this.password);

    this.http.get("api/users/login", { params, observe: 'response' })
      .pipe(
        finalize(() => this.loginInProgress = false)
      )
      .subscribe({
        next: (response) => {
          if (response.status === 200) {
            const token = response.headers.get('Authorization');
            if (token) {
              sessionStorage.setItem('authToken', token);
              window.dispatchEvent(new Event('auth-change'));
              this.status = '';
              this.router.navigate(['/']);
            } else {
              this.status = 'Error: No se recibió el token de autenticación.';
            }
            this.cd.detectChanges();
          }
        },
        error: (err: HttpErrorResponse) => {
          if (err.status === 400) {
            this.status = 'Error: Faltan datos en la solicitud.';
          } else if (err.status === 401) {
            this.status = 'Error: Credenciales inválidas.';
          } else {
            this.status = `Error inesperado: ${err.status}`;
          }
          this.cd.detectChanges();
          console.error('Login failed:', err);
        }
      });
  }
}
