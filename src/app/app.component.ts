import {ChangeDetectionStrategy, Component, inject, OnInit, signal} from '@angular/core';
import {Router, RouterLink, RouterOutlet} from '@angular/router';
import {defaultAvatarUrl, UserService} from './services/user.service';
import {NzBreadCrumbComponent, NzBreadCrumbItemComponent} from 'ng-zorro-antd/breadcrumb';
import {
  NzContentComponent,
  NzFooterComponent,
  NzHeaderComponent,
  NzLayoutComponent,
  NzSiderComponent
} from 'ng-zorro-antd/layout';
import {NzIconDirective, NzIconService} from 'ng-zorro-antd/icon';
import {NzMenuDirective, NzMenuItemComponent, NzSubMenuComponent} from 'ng-zorro-antd/menu';
import {
  BarChartOutline,
  LoginOutline,
  LogoutOutline,
  UnorderedListOutline,
  UserAddOutline
} from '@ant-design/icons-angular/icons';
import {NzImageDirective} from 'ng-zorro-antd/image';
import {AuthService} from './services/auth.service';
import {ResolveAvatarUrlPipe} from './pipes/resolve-avatar-url.pipe';
import {ResolveUsernamePipe} from './pipes/resolve-username.pipe';
import {CutTextPipe} from './pipes/cut-text.pipe';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NzBreadCrumbComponent, NzBreadCrumbItemComponent, NzContentComponent, NzFooterComponent, NzHeaderComponent, NzIconDirective, NzLayoutComponent, NzMenuDirective, NzMenuItemComponent, NzSiderComponent, NzSubMenuComponent, NzImageDirective, RouterLink, ResolveAvatarUrlPipe, ResolveUsernamePipe, CutTextPipe],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppComponent implements OnInit {

  private userService = inject(UserService);
  private authService = inject(AuthService)
  private router = inject(Router);

  constructor(private iconService: NzIconService) {
    this.iconService.addIcon(UnorderedListOutline, LogoutOutline, LoginOutline, BarChartOutline, UserAddOutline);
  }

  userInfo = this.authService.info
  isLoadingUserInfo = signal(false)

  selectedSidebarNavName = signal('')
  isCollapsed = false

  ngOnInit(): void {
    const uid = localStorage.getItem('uid');
    if (uid && !this.userInfo()) {
      this.isLoadingUserInfo.set(true)
      this.authService.getRegistrationInfoByUID(uid).subscribe(authInfo => {
        if (!authInfo) {
          localStorage.removeItem('uid')
          this.router.navigate(['login'])
          console.log('Текущий пользователь не был найден')
        }
        this.userService.getUserProfileById(authInfo.id).subscribe((profile) => {
          this.authService.info.set({
            id: profile.id,
            username: profile.username,
            avatarUrl: profile.avatarUrl
          })
          this.isLoadingUserInfo.set(false)
        })
      })
    }
  }

  logout() {
    this.authService.logout().subscribe(() => {
      this.userInfo.set(null)
    })
  }

  setSelectedSidebarNavName(name: string) {
    this.selectedSidebarNavName.set(name)
  }

  protected readonly defaultAvatarUrl = defaultAvatarUrl;
}
