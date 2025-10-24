import {ChangeDetectionStrategy, Component, inject, OnInit} from '@angular/core';
import {AuthService} from '../../services/auth.service';
import {FormsModule} from '@angular/forms';
import {UserService} from '../../services/user.service';
import {Router} from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})

export class LoginComponent implements OnInit {

  private authService = inject(AuthService)
  private userService = inject(UserService)
  private router = inject(Router);

  email = ''
  password = ''

  login() {
    this.authService.login(this.email, this.password)
      .subscribe((uid) => {
        this.authService.getRegistrationInfoByUID(uid).subscribe(authInfo => {
          if (!authInfo) {
            localStorage.removeItem('uid')
            console.log('Текущий пользователь не был найден')
          }
          this.userService.getUserProfileById(authInfo.id).subscribe((profile) => {
            this.authService.info.set({
              id: profile.id,
              username: profile.username,
              avatarUrl: profile.avatarUrl
            })
            this.router.navigate(['user-profile', profile.id])
          })
        })
      })
  }

  ngOnInit(): void {
    if (this.authService.info())
      this.router.navigate(['feed'])
  }
}
