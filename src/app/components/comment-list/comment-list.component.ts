import {ChangeDetectionStrategy, Component, inject, input, OnInit, signal} from '@angular/core';
import {UUID} from '../../services/firestore.service';
import {CommentService} from '../../services/comment.service';
import {NzListComponent} from 'ng-zorro-antd/list';
import {
  NzCommentActionComponent,
  NzCommentAvatarDirective,
  NzCommentComponent,
  NzCommentContentDirective
} from 'ng-zorro-antd/comment';
import {NzAvatarComponent} from 'ng-zorro-antd/avatar';
import {defaultAvatarUrl, UserProfile, UserService} from '../../services/user.service';
import {RouterLink} from '@angular/router';
import {DatePipe, NgTemplateOutlet} from '@angular/common';
import {map, of, switchMap} from 'rxjs';
import {toFullComment} from '../../utils/map-funcs';
import {ResolveUsernamePipe} from '../../pipes/resolve-username.pipe';
import {CutTextPipe} from '../../pipes/cut-text.pipe';
import {LocalTimestampPipe} from '../../pipes/local-timestamp.pipe';
import {ResolveAvatarUrlPipe} from '../../pipes/resolve-avatar-url.pipe';
import {NzIconDirective, NzIconService} from 'ng-zorro-antd/icon';
import {SendOutline} from '@ant-design/icons-angular/icons';
import {FormsModule} from '@angular/forms';
import {NzAutosizeDirective, NzInputDirective} from 'ng-zorro-antd/input';
import {UserInfo} from '../../services/auth.service';

export interface FullComment {
  id: UUID
  content: string
  userInfo: UserInfo
  postId: UUID
  createdAt: number
  updatedAt: number
}

@Component({
  selector: 'app-comment-list',
  standalone: true,
  imports: [
    NzListComponent,
    NzCommentActionComponent,
    NzCommentContentDirective,
    NzAvatarComponent,
    NzCommentComponent,
    NzCommentAvatarDirective,
    RouterLink,
    NgTemplateOutlet,
    ResolveUsernamePipe,
    CutTextPipe,
    DatePipe,
    LocalTimestampPipe,
    ResolveAvatarUrlPipe,
    FormsModule,
    NzAutosizeDirective,
    NzIconDirective,
    NzInputDirective
  ],
  templateUrl: './comment-list.component.html',
  styleUrl: './comment-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CommentListComponent implements OnInit {

  private commentService = inject(CommentService);
  protected userService = inject(UserService);

  constructor(private iconService: NzIconService) {
    this.iconService.addIcon(SendOutline);
  }

  postId = input.required<UUID>();
  profile = input.required<UserInfo | null>();

  comments = signal<FullComment[] | null>(null)

  newContent = signal('')

  ngOnInit() {
    this.commentService.getCommentsByPostId(this.postId()).pipe(
      switchMap(comments => {
          if (comments.length)
            return this.userService.getDistinctUserProfilesByIds(comments.map(comment => comment.userId))
              .pipe(
                map(userProfiles => comments.map(comment =>
                  toFullComment(comment, userProfiles.find(profile => profile.id === comment.userId)!)))
              )
          return of([])
        }
      )
    ).subscribe(this.comments.set)
  }

  createComment() {
    const profile = this.profile()
    if (!profile) {
      console.log('Оставить комментарий может только авторизованный пользователь')
      return
    }
    const comment = {
      id: crypto.randomUUID(),
      postId: this.postId(),
      userId: profile.id,
      content: this.newContent(),
      createdAt: Date.now(),
      updatedAt: Date.now()
    }
    this.commentService.createComment(comment)
      .subscribe(() => {
        this.comments.set([...this.comments()!, toFullComment(comment, profile)])
        this.newContent.set('')
      })
  }
}
