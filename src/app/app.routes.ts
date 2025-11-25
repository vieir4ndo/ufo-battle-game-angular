import { Routes } from '@angular/router';
import { SignIn } from './components/sign-in/sign-in';
import { SignUp } from './components/sign-up/sign-up';
import { Game } from './components/game/game';
import { Settings } from './components/settings/settings';
import { Records } from './components/records/records';
import { Home } from './components/home/home';
import { GameOver } from './components/game-over/game-over';

export const routes: Routes = [
   { path: '', component: Home },
   { path: 'login', component: SignIn },
   { path: 'register', component: SignUp },
   { path: 'play', component: Game },
   { path: 'preferences', component: Settings },
   { path: 'records', component: Records },
   { path: 'game-finished', component: GameOver }
];