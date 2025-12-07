import { Component } from '@angular/core';
import { Ufo } from './components/ufo/ufo';

@Component({
  selector: 'app-game',
  imports: [
    Ufo
  ],
  templateUrl: './game.html',
  styleUrl: './game.css',
})
export class Game {

}
