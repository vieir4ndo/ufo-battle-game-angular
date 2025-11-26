import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

interface Record {
  username: string;
  punctuation: number;
  ufos: number;
  disposedTime: number;
  recordDate: string;
}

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

  constructor(private router: Router, private http: HttpClient, 
  private cd: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.fetchRecords();
  }

 fetchRecords(): void {
  this.status = 'Cargando récords...';

  this.http.get<Record[]>('/api/records', {
    headers: { 'Cache-Control': 'no-cache' },
  })
    .subscribe({
      next: (data) => {
        console.log('DATA RECEBIDA:', data);
        this.records = data || [];
        this.status = (data && data.length > 0) ? null : 'No hay récords disponibles.';
        console.log(this.status);
        this.cd.detectChanges();
      },
      error: (err) => {
        console.error('ERRO NA REQUISIÇÃO:', err);
        this.status = 'Erro de conexão.';
        this.cd.detectChanges();
      }
    });
}
}
