import {ChangeDetectionStrategy, Component, input} from '@angular/core';
import {Post} from '../../services/post.service';
import {PostComponent} from '../post/post.component';
import {FullPost} from '../user-posts-container/user-posts-container.component';

@Component({
  selector: 'app-another-post-list',
  standalone: true,
  imports: [
    PostComponent
  ],
  templateUrl: './another-post-list.component.html',
  styleUrl: './another-post-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AnotherPostListComponent {

  posts = input.required<FullPost[]>()

}
