import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { environment } from '../../../environment';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
})
export class Settings implements OnInit {
  ufoCount: number = environment.DEFAULT_UFOS;
  gameTime: number = environment.DEFAULT_GAME_TIME;
  statusMessage: string = '';

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.loadSettings();
  }

  loadSettings(): void {
    try {
      const rawSettings = localStorage.getItem('ufo_settings');
      if (rawSettings) {
        const settings = JSON.parse(rawSettings);
        this.ufoCount = settings.ufoCount || environment.DEFAULT_UFOS;
        this.gameTime = settings.gameTime || environment.DEFAULT_GAME_TIME;
      } else {
        this.ufoCount = environment.DEFAULT_UFOS;
        this.gameTime = environment.DEFAULT_GAME_TIME;
      }
    } catch (e) {
      console.warn('Error loading settings', e);
    }
  }

  saveSettings(): void {
    const settings = {
      ufoCount: Number(this.ufoCount) || environment.DEFAULT_UFOS,
      gameTime: Number(this.gameTime) || environment.DEFAULT_GAME_TIME,
    };
    try {
      localStorage.setItem('ufo_settings', JSON.stringify(settings));
      this.statusMessage = 'Configuraciones guardadas.';
      setTimeout(() => { this.statusMessage = ''; }, 1500);
    } catch (e) {
      console.warn('Error saving settings', e);
      this.statusMessage = 'Error al guardar las configuraciones.';
    }
  }
}
