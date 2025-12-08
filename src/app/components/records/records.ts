import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Record } from '../../models/record.model';

@Component({
  selector: 'app-records',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './records.html',
  styleUrls: ['./records.css']
})
export class Records implements OnInit {
  records: Record[] = [];
  status: string | null = null;
  personalRecords: Record[] = [];
  personalStatus: string | null = null;
  isLoggedIn: boolean = false;

  constructor(private router: Router, private http: HttpClient,
    private cd: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.fetchRecords();
    this.checkAndFetchPersonalRecords();
    window.addEventListener('auth-change', () => {
      this.checkAndFetchPersonalRecords();
    });
  }

  fetchRecords(): void {
    this.status = 'Cargando récords...';

    this.http.get<Record[]>('/api/records', {
      headers: { 'Cache-Control': 'no-cache' },
    })
      .subscribe({
        next: (data) => {
          this.records = data || [];
          this.status = (data && data.length > 0) ? null : 'No hay récords disponibles.';
          this.cd.detectChanges();
        },
        error: (err) => {
          this.status = 'Erro de conexão.';
          this.cd.detectChanges();
        }
      });
  }

  private checkAndFetchPersonalRecords(): void {
    const token = sessionStorage.getItem('authToken');
    if (!token) {
      this.isLoggedIn = false;
      this.personalRecords = [];
      this.personalStatus = null;
      this.cd.detectChanges();
      return;
    }

    this.isLoggedIn = true;

    const username = this.getUsernameFromToken(token);
    if (!username) {
      this.personalStatus = 'No se pudo obtener el nombre de usuario desde el token.';
      return;
    }

    this.fetchPersonalRecords(username, token);
  }

  private getUsernameFromToken(token: string): string | null {
    try {
      const parts = token.split('.');
      if (parts.length < 2) return null;
      const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
      return payload.username || payload.sub || payload.name || null;
    } catch (e) {
      return null;
    }
  }

  private fetchPersonalRecords(username: string, token: string): void {
    this.personalStatus = 'Cargando sus récords...';

    this.http.get<Record[]>(`/api/records/${encodeURIComponent(username)}`, {
      headers: {
        'Cache-Control': 'no-cache',
        'Authorization': token
      }
    }).subscribe({
      next: (data) => {
        this.personalRecords = data || [];
        this.personalStatus = (data && data.length > 0) ? null : 'No hay récords personales disponibles.';
        this.cd.detectChanges();
      },
      error: (err) => {
        if (err?.status === 401) {
          this.personalStatus = 'No autenticado o token inválido.';
        } else {
          this.personalStatus = 'Erro de conexão.';
        }
        this.cd.detectChanges();
      }
    });
  }
}
