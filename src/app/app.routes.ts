import {Routes} from '@angular/router';
import {LoginComponent} from './components/login/login.component';
import {RegistrationComponent} from './components/registration/registration.component';
import {FeedComponent} from './components/feed/feed.component';
import {UserProfileContainerComponent} from './components/user-profile-container/user-profile-container.component';

export const routes: Routes = [
  {path: 'login', component: LoginComponent},
  {path: 'registration', component: RegistrationComponent},
  {path: 'user-profile/:id', component: UserProfileContainerComponent},
  //{path: 'charts', component: },
  {path: 'feed', component: FeedComponent},
  {path: '**', redirectTo: 'feed'}
];
