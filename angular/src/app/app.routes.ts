import { Routes } from '@angular/router';
import { playGuard } from './core/play.guard';
import { GameHost } from './shell/game-host/game-host.component';
import { Home } from './shell/home/home.component';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'play/:gameId/:modeId/:difficulty', component: GameHost, canActivate: [playGuard] },
  { path: '**', redirectTo: '' },
];
