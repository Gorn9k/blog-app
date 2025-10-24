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
import {Post, PostService} from '../../services/post.service';
import {UUID} from '../../services/firestore.service';
import {FormsModule} from '@angular/forms';
import {NzAutosizeDirective, NzInputDirective} from 'ng-zorro-antd/input';
import {NzCardComponent} from 'ng-zorro-antd/card';
import {TagListComponent} from '../tag-list/tag-list.component';
import {PostComponent} from '../post/post.component';
import {FullPost} from '../user-posts-container/user-posts-container.component';
import {toFullPost, toPost} from '../../utils/map-funcs';
import {Tag} from '../../services/tag.service';
import {UserProfile} from '../../services/user.service';

@Component({
  selector: 'app-my-post-list',
  standalone: true,
  imports: [
    FormsModule,
    NzAutosizeDirective,
    NzCardComponent,
    NzInputDirective,
    TagListComponent,
    PostComponent
  ],
  templateUrl: './my-post-list.component.html',
  styleUrl: './my-post-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MyPostListComponent implements OnChanges {

  private postService = inject(PostService);

  posts = input.required<FullPost[]>()
  userProfile = input.required<UserProfile>()

  writablePosts!: WritableSignal<FullPost[]>
  title = signal('')
  content = signal('')

  selectedTagIds = signal<Tag[]>([])

  ngOnChanges(): void {
    this.writablePosts = signal(this.posts())
  }

  createPost() {
    const newPost = {
      id: crypto.randomUUID(),
      title: this.title(),
      content: this.content(),
      tagIds: this.selectedTagIds().map(tag => tag.id),
      userId: this.userProfile().id,
      likeUserIds: [],
      createdAt: Date.now(),
      updatedAt: Date.now()
    }
    this.postService.createPost(newPost).subscribe(() => {
      this.writablePosts.set([
        ...this.writablePosts(),
        toFullPost(newPost, this.userProfile(), this.selectedTagIds())
      ])
      this.title.set('')
      this.content.set('')
      this.selectedTagIds.set([])
    })
  }

  updatePost(newPost: FullPost) {
    console.log(newPost)
    this.postService.updatePost(toPost(newPost)).subscribe(() =>
      this.writablePosts.set(
        [
          ...this.writablePosts().filter(post => post.id !== newPost.id),
          newPost
        ]
      )
    )
  }

  saveSelectedTags(tags: Tag[]) {
    this.selectedTagIds.set(tags);
  }
}
