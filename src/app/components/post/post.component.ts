import {ChangeDetectionStrategy, Component, inject, input, output, signal} from '@angular/core';
import {CommentService} from '../../services/comment.service';
import {NzCardComponent} from 'ng-zorro-antd/card';
import {CommentOutline, LikeOutline} from '@ant-design/icons-angular/icons';
import {NzIconDirective, NzIconService} from 'ng-zorro-antd/icon';
import {CommentListComponent} from '../comment-list/comment-list.component';
import {NzDividerComponent} from 'ng-zorro-antd/divider';
import {AuthService} from '../../services/auth.service';
import {FullPost} from '../user-posts-container/user-posts-container.component';
import {TagListPipe} from '../../pipes/tag-list.pipe';
import {ResolveUsernamePipe} from '../../pipes/resolve-username.pipe';
import {CutTextPipe} from '../../pipes/cut-text.pipe';
import {NzImageDirective} from 'ng-zorro-antd/image';
import {ResolveAvatarUrlPipe} from '../../pipes/resolve-avatar-url.pipe';
import {RouterLink} from '@angular/router';

@Component({
  selector: 'app-post',
  standalone: true,
  imports: [
    NzCardComponent,
    NzIconDirective,
    CommentListComponent,
    NzDividerComponent,
    TagListPipe,
    ResolveUsernamePipe,
    CutTextPipe,
    NzImageDirective,
    ResolveAvatarUrlPipe,
    RouterLink
  ],
  providers: [
    {
      provide: CommentService,
      useClass: CommentService
    }
  ],
  templateUrl: './post.component.html',
  styleUrl: './post.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PostComponent {

  private authService = inject(AuthService);

  constructor(private iconService: NzIconService) {
    this.iconService.addIcon(LikeOutline, CommentOutline);
  }

  changePost = output<FullPost>()

  post = input.required<FullPost>();
  userInfo = this.authService.info;

  showComments = signal(false)

  setShowComments() {
    this.showComments.set(!this.showComments());
  }

  like() {
    const userId = this.userInfo()?.id
    if (!userId) {
      console.log('Лайкнуть может только авторизованный пользователь')
      return
    }
    if (this.post().likeUserIds.includes(userId)) {
      this.changePost.emit({
        ...this.post(),
        likeUserIds: this.post().likeUserIds.filter(likeUserId => likeUserId !== userId)
      })
    } else {
      this.changePost.emit({
        ...this.post(),
        likeUserIds: [...this.post().likeUserIds, userId]
      })
    }
  }
}
