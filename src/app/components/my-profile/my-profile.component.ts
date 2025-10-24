import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  OnChanges,
  OnInit,
  signal,
  WritableSignal
} from '@angular/core';
import {UserProfile, UserService} from '../../services/user.service';
import {FormsModule} from '@angular/forms';
import {NzIconDirective} from 'ng-zorro-antd/icon';
import {NzImageDirective} from 'ng-zorro-antd/image';
import {NzInputDirective} from 'ng-zorro-antd/input';
import {ResolveAvatarUrlPipe} from '../../pipes/resolve-avatar-url.pipe';
import {ResolveUsernamePipe} from '../../pipes/resolve-username.pipe';
import {CutTextPipe} from '../../pipes/cut-text.pipe';
import {AuthService} from '../../services/auth.service';
import {UserPostsContainerComponent} from '../user-posts-container/user-posts-container.component';

@Component({
  selector: 'app-my-profile',
  standalone: true,
  imports: [
    FormsModule,
    NzIconDirective,
    NzImageDirective,
    NzInputDirective,
    ResolveAvatarUrlPipe,
    ResolveUsernamePipe,
    CutTextPipe,
    UserPostsContainerComponent
  ],
  templateUrl: './my-profile.component.html',
  styleUrl: './my-profile.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MyProfileComponent implements OnChanges {

  private userService = inject(UserService);
  private authService = inject(AuthService)

  profile = input.required<UserProfile>()

  writableProfile!: WritableSignal<UserProfile>
  newUserName!: WritableSignal<string>

  isEditMode = signal(false)

  ngOnChanges(): void {
    this.writableProfile = signal(this.profile())
    this.newUserName = signal(this.writableProfile().username)
  }

  setIsEditMode() {
    this.isEditMode.set(!this.isEditMode())
    this.newUserName.set(this.writableProfile().username)
  }

  updateUserProfile() {
    const newProfile = {
      ...this.writableProfile(),
      username: this.newUserName()
    }
    this.userService.updateUserProfile(newProfile).subscribe(() => {
      this.writableProfile.set(newProfile)
      this.authService.info.set({
        id: this.writableProfile().id,
        username: this.newUserName(),
        avatarUrl: this.writableProfile().avatarUrl,
      })
      this.setIsEditMode()
    })
  }
}
