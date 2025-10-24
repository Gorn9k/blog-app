import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {AuthService} from '../../services/auth.service';
import {FormsModule} from '@angular/forms';
import {defaultAvatarUrl, UserService} from '../../services/user.service';
import {Router} from '@angular/router';
import {forkJoin, of} from 'rxjs';
import {catchError, tap} from 'rxjs/operators';

@Component({
  selector: 'app-registration',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './registration.component.html',
  styleUrl: './registration.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RegistrationComponent {

  private authService = inject(AuthService)
  private userService = inject(UserService)
  private router = inject(Router);

  email = ''
  password = ''

  register() {
    this.authService.register(this.email, this.password)
      .subscribe((uid) => {
        const userId = crypto.randomUUID()
        const userProfile = {
          id: userId,
          avatarUrl: defaultAvatarUrl,
          username: '',
          createdAt: Date.now(),
          updatedAt: Date.now()
        }
        const registrationInfo = {id: userId, uid}
        forkJoin([
          this.userService.createUserProfile(userProfile),
          this.authService.createAuthInfo(registrationInfo)
        ]).pipe(
          catchError(error => {
            console.log(`Не удалось завершить регистрацию пользователя: ${error.message}`)
            return of()
          })
        ).subscribe(() => {
          this.router.navigate(['login']);
        })
      })
  }
}
