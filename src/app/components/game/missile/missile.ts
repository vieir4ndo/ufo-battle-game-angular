import { Component, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-missile',
  imports: [],
  templateUrl: './missile.html',
  styleUrl: './missile.css',
})
export class Missile implements OnInit {

  @Input({ required: true }) gamePaused! : boolean;
  @Input({ required: true }) alreadyLaunched! : boolean;
  @Input() missile!: MisselModel;

  private keysPressed: { [key: string]: boolean } = {};

  ngOnInit(){
    setInterval(() => this.handlePlayerActions(), 15);
  }

  moveMissileRight(): void {
    if (this.alreadyLaunched || this.gamePaused) return;
    const rLimit = window.innerWidth;
    const hstep = 10;
    let newLeft = this.missile.left + hstep;
    if (newLeft + this.missile.width > rLimit) {
      newLeft = rLimit - this.missile.width;
    }
    this.missile.left = newLeft;
  }

  moveMissileLeft(): void {
    if (this.alreadyLaunched || this.gamePaused) return;
    const hstep = 10;
    let newLeft = this.missile.left - hstep;
    if (newLeft < 0) {
      newLeft = 0;
    }
    this.missile.left = newLeft;
  }

   handlePlayerActions(): void {
    if (this.gamePaused) return;
    if (this.keysPressed['ArrowRight']) {
      this.moveMissileRight();
    }
    if (this.keysPressed['ArrowLeft']) {
      this.moveMissileLeft();
    }
  }
  
}

export interface MisselModel { 
    left : number;
    bottom : number;
    width : number;
    height : number;
  };