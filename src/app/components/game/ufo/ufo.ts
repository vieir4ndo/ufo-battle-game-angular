import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-ufo',
  imports: [],
  templateUrl: './ufo.html',
  styleUrl: './ufo.css',
})
export class Ufo {
  @Input() data! : UfoModel;
}

export interface UfoModel { 
  left: number;
  bottom: number;
  width : number;
  direction: 1 | -1;
  hit : boolean;
  display : 'none' | 'block';
  src : string;
  //element?: any;
  };