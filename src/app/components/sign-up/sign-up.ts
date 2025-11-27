import { Component, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-sign-up',
  imports: [CommonModule, FormsModule],
  templateUrl: './sign-up.html',
  styleUrls: ['./sign-up.css'],
  encapsulation: ViewEncapsulation.None
})
export class SignUp {
    username = '';
    email = '';
    password = '';
    passwordRepeat = '';
    status = '';
    isRegistering = false;

    constructor(private http: HttpClient, private router: Router) {}

    async registerUser() {
        if (!this.username || !this.email || !this.password || !this.passwordRepeat) {
            this.status = 'Por favor, rellene todos los campos.';
            return;
        }

        if (this.password !== this.passwordRepeat) {
            this.status = 'Las contraseñas no coinciden.';
            return;
        }

        if (this.username.length > 8) {
            this.status = 'El nombre de usuario no puede tener más de 8 caracteres.';
            return;
        }

        this.status = 'Registrando...';
        this.isRegistering = true;

        const body = new URLSearchParams();
        body.append('username', this.username);
        body.append('email', this.email);
        body.append('password', this.password);

        const headers = new HttpHeaders({
            'Content-Type': 'application/x-www-form-urlencoded',
        });

        try {
            const response = await this.http.post(
                "/api/users",
                body.toString(),
                { headers, observe: 'response' }
            ).toPromise();

            if (response?.status === 201) {
                this.status = '¡Usuario creado con éxito! Redirigiendo al menu...';
                setTimeout(() => {
                    this.router.navigate([""]);
                }, 2000);
            } else if (response?.status === 400) {
                this.status = 'Error: Faltan datos en la solicitud.';
            } else if (response?.status === 409) {
                this.status = 'Error: El nombre de usuario ya existe.';
            } else if (response?.status === 500) {
                this.status = 'Error del servidor. Inténtelo de nuevo más tarde.';
            } else {
                this.status = `Error inesperado: ${response?.status}`;
            }
        } catch (error: any) {
            console.error('Registration failed:', error);
            this.status = `Error de conexión. No se pudo completar el registro. ${error.message || ''}`;
        } finally {
            this.isRegistering = false;
        }
    }
}
