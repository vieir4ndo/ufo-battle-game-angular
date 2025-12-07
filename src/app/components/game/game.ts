import { Component, OnInit, ViewChild } from '@angular/core';
import { NgFor } from '@angular/common';
import { Ufo } from './components/ufo/ufo';
import { environment } from '../../../environment';
import { Missel } from './components/missel/missel';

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
export class Game implements OnInit {

  @ViewChild('background', { static: false }) element: any;
  ufos: { id: string, top: string, left: string }[] = [];

  private ufoCount!: number;

  ngOnInit(): void {
    const settings = JSON.parse(localStorage.getItem('ufo_settings') || '{}');
    this.ufoCount = settings.ufoCount || environment.DEFAULT_UFOS;
    for (let i = 0; i < this.ufoCount; i++) {
      this.ufos.push({
        id: `ufo-${i}`,
        top: 100 + Math.random() * (window.innerHeight - 100 - 60 - 76.5 - 70) + 'px',
        left: 100 + Math.random() * (window.innerWidth - 60) + 'px'
      });
    }
  }
}
