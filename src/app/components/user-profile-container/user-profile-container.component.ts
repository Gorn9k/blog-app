import {ChangeDetectionStrategy, Component, computed, inject, Signal} from '@angular/core';
import {UserProfile, UserService} from '../../services/user.service';
import {AuthService} from '../../services/auth.service';
import {Observable, switchMap} from 'rxjs';
import {NzIconService} from 'ng-zorro-antd/icon';
import {EditOutline} from '@ant-design/icons-angular/icons';
import {ActivatedRoute} from '@angular/router';
import {AsyncPipe, NgTemplateOutlet} from '@angular/common';
import {toSignal} from '@angular/core/rxjs-interop';
import {MyProfileComponent} from '../my-profile/my-profile.component';
import {AnotherProfileComponent} from '../another-profile/another-profile.component';
import {UserPostsContainerComponent} from '../user-posts-container/user-posts-container.component';

@Component({
  selector: 'app-user-profile-container',
  standalone: true,
  imports: [
    AsyncPipe,
    MyProfileComponent,
    AnotherProfileComponent,
    UserPostsContainerComponent,
    NgTemplateOutlet
  ],
  templateUrl: './user-profile-container.component.html',
  styleUrl: './user-profile-container.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserProfileContainerComponent {

  private authService = inject(AuthService)
  private userService = inject(UserService)
  private route = inject(ActivatedRoute)

  profile: Signal<UserProfile | null>

  constructor(private iconService: NzIconService) {
    this.iconService.addIcon(EditOutline);
    this.profile = toSignal(this.route.params.pipe(
      switchMap(params => this.userService.getUserProfileById(params['id']))
    ), {initialValue: null})
  }

  isMe = computed(() => {
    const userInfo = this.authService.info()
    const profileInfo = this.profile()
    if (!userInfo || !profileInfo)
      return false
    return userInfo.id === profileInfo.id
  })
}
