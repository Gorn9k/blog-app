import {ChangeDetectionStrategy, Component, inject, OnDestroy, OnInit} from '@angular/core';
import {NzOptionComponent, NzSelectComponent} from 'ng-zorro-antd/select';
import {FormsModule} from '@angular/forms';
import {TagService} from '../../services/tag.service';
import {PostService} from '../../services/post.service';
import {UUID} from '../../services/firestore.service';
import {PostComponent} from '../post/post.component';
import {NzDividerComponent} from 'ng-zorro-antd/divider';
import {map, Subscription, switchMap} from 'rxjs';
import {toFullPost, toPost} from '../../utils/map-funcs';
import {UserService} from '../../services/user.service';
import {AsyncPipe} from '@angular/common';
import {FullPost} from '../user-posts-container/user-posts-container.component';

@Component({
  selector: 'app-feed',
  standalone: true,
  imports: [
    NzSelectComponent,
    FormsModule,
    NzOptionComponent,
    PostComponent,
    NzDividerComponent,
    AsyncPipe
  ],
  templateUrl: './feed.component.html',
  styleUrl: './feed.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FeedComponent implements OnInit, OnDestroy {

  private tagService = inject(TagService);
  private postService = inject(PostService);
  private userService = inject(UserService);

  tags = this.tagService.tags

  posts = this.postService.posts
  tagIdsFilter$ = this.tagService.tagIdsFilter.asObservable();
  tagIdsFilterSubscription: Subscription | null = null

  selectedTagIds: UUID[] = []

  ngOnInit(): void {
    this.tagService.getAllTags().subscribe()
    this.tagIdsFilterSubscription = this.tagIdsFilter$.pipe(
      switchMap(tagIds => this.postService.getPostsByTags(tagIds).pipe(
        switchMap(posts =>
          this.userService.getDistinctUserProfilesByIds(posts.map(post => post.userId)).pipe(
            map(userProfiles => posts.map(post => toFullPost(post,
              userProfiles.find(profile => profile.id === post.userId)!,
              post.tagIds.length ? this.tags().filter(tag => post.tagIds.includes(tag.id)) : [])))
          ))
      )),
    ).subscribe(this.postService.posts.set)
  }

  updatePost(newPost: FullPost) {
    this.postService.updatePost(toPost(newPost)).subscribe(() =>
      this.postService.posts.set(
        [
          ...this.posts()!.filter(post => post.id !== newPost.id),
          newPost
        ]
      )
    )
  }

  changeSelectedTagIds() {
    this.tagService.tagIdsFilter.next(this.selectedTagIds)
  }

  ngOnDestroy(): void {
    this.tagIdsFilterSubscription && this.tagIdsFilterSubscription.unsubscribe()
  }
}
