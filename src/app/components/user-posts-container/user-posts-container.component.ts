import {ChangeDetectionStrategy, Component, inject, input, OnChanges, OnDestroy, OnInit, signal} from '@angular/core';
import {UUID} from '../../services/firestore.service';
import {Post, PostService} from '../../services/post.service';
import {BehaviorSubject, forkJoin, map, of, Subscription, switchMap} from 'rxjs';
import {AsyncPipe} from '@angular/common';
import {MyPostListComponent} from '../my-post-list/my-post-list.component';
import {AnotherPostListComponent} from '../another-post-list/another-post-list.component';
import {Tag, TagService} from '../../services/tag.service';
import {UserProfile, UserService} from '../../services/user.service';
import {toFullPost} from '../../utils/map-funcs';
import {UserInfo} from '../../services/auth.service';

export interface FullPost {
  id: UUID
  title: string
  content: string
  likeUserIds: UUID[]
  userInfo: UserInfo
  tags: Tag[]
  createdAt: number
  updatedAt: number
}

@Component({
  selector: 'app-user-posts-container',
  standalone: true,
  imports: [
    AsyncPipe,
    MyPostListComponent,
    AnotherPostListComponent
  ],
  templateUrl: './user-posts-container.component.html',
  styleUrl: './user-posts-container.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserPostsContainerComponent implements OnInit, OnChanges, OnDestroy {

  private postService = inject(PostService)
  private tagService = inject(TagService)
  private userProfileService = inject(UserService)

  userProfile = input.required<UserProfile>()
  isMe = input.required<boolean>();

  posts = this.postService.posts

  userIdBehaviorSubject: BehaviorSubject<UUID> | null = null;
  userIdBehaviorSubjectSubscription: Subscription | null = null;

  ngOnInit(): void {
    this.userIdBehaviorSubject = new BehaviorSubject<UUID>(this.userProfile().id);
    this.userIdBehaviorSubjectSubscription = this.userIdBehaviorSubject.pipe(
      switchMap(userId => forkJoin<[Post[], Tag[]]>([
        this.postService.getPostsByUserId(this.userProfile().id),
        this.tagService.getAllTags()
      ]).pipe(
        switchMap(result => {
            const userIds = result[0].map(post => post.userId)
            if (!userIds.length)
              return of([])
            return this.userProfileService.getDistinctUserProfilesByIds(userIds)
              .pipe(
                map(profiles => result[0].map(post => toFullPost(post,
                  profiles.find(profile => profile.id === post.userId)!,
                  result[1].length ? post.tagIds.map(tagId =>
                    result[1].find(tag => tag.id === tagId)!) : [])))
              )
          }
        )
      ))
    ).subscribe(this.postService.posts.set)
  }

  ngOnChanges(): void {
    if (this.userIdBehaviorSubject) {
      this.posts.set(null)
      this.userIdBehaviorSubject.next(this.userProfile().id)
    }
  }

  ngOnDestroy(): void {
    if (this.userIdBehaviorSubjectSubscription)
      this.userIdBehaviorSubject!.unsubscribe()
  }
}
