import { Routes } from '@angular/router';
import { gameGuard, playerGuard, settingsGuard, singleModeGuard } from './core/guards';
import { GameHost } from './shell/game-host/game-host.component';
import { LevelMenu } from './shell/game-menu/level-menu.component';
import { ModeMenu } from './shell/game-menu/mode-menu.component';
import { Home } from './shell/home/home.component';
import { NewProfile } from './shell/profiles/new-profile.component';
import { Profiles } from './shell/profiles/profiles.component';
import { Settings } from './shell/settings/settings.component';

export const routes: Routes = [
  { path: 'profiles', component: Profiles },
  { path: 'profiles/new', component: NewProfile },
  { path: 'settings', component: Settings, canActivate: [settingsGuard] },
  { path: '', pathMatch: 'full', component: Home, canActivate: [playerGuard] },
  {
    path: 'games/:gameId',
    component: ModeMenu,
    // When several guards redirect, the first one wins.
    canActivate: [playerGuard, gameGuard, singleModeGuard],
  },
  {
    path: 'games/:gameId/:modeId',
    component: LevelMenu,
    canActivate: [playerGuard, gameGuard],
  },
  {
    path: 'play/:gameId/:modeId/:difficulty',
    component: GameHost,
    canActivate: [playerGuard, gameGuard],
  },
  { path: '**', redirectTo: '' },
];
