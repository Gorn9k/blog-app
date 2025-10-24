import {ChangeDetectionStrategy, Component, input, signal} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {NzIconDirective} from 'ng-zorro-antd/icon';
import {NzImageDirective} from 'ng-zorro-antd/image';
import {NzInputDirective} from 'ng-zorro-antd/input';
import {UserProfile} from '../../services/user.service';
import {ResolveAvatarUrlPipe} from '../../pipes/resolve-avatar-url.pipe';

@Component({
  selector: 'app-another-profile',
  standalone: true,
  imports: [
    FormsModule,
    NzIconDirective,
    NzImageDirective,
    NzInputDirective,
    ResolveAvatarUrlPipe
  ],
  templateUrl: './another-profile.component.html',
  styleUrl: './another-profile.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AnotherProfileComponent {

  profile = input.required<UserProfile>()
}
