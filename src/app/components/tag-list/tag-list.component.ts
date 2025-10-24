import {ChangeDetectionStrategy, Component, inject, output, signal} from '@angular/core';
import {Tag, TagService} from '../../services/tag.service';
import {UUID} from '../../services/firestore.service';
import {FormsModule} from '@angular/forms';
import {NzSelectModule} from 'ng-zorro-antd/select';
import {NzDividerModule} from 'ng-zorro-antd/divider';
import {NzInputModule} from 'ng-zorro-antd/input';
import {NzIconModule} from 'ng-zorro-antd/icon';

@Component({
  selector: 'app-tag-list',
  standalone: true,
  imports: [
    FormsModule,
    NzDividerModule,
    NzIconModule,
    NzInputModule,
    NzSelectModule
  ],
  templateUrl: './tag-list.component.html',
  styleUrl: './tag-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TagListComponent {

  private tagService = inject(TagService);

  changeSelectedTags = output<Tag[]>();

  tags = this.tagService.tags

  selectedTagIds: UUID[] = [];

  newTagName = signal('')

  constructor() {
    if (!this.tags().length)
      this.tagService.getAllTags().subscribe(this.tags.set)
  }

  changeSelectedOptions(tagIds: UUID[]): void {
    this.changeSelectedTags.emit(this.tags().filter(tag => tagIds.includes(tag.id)));
  }

  createTag() {
    const newTag = {
      id: crypto.randomUUID(),
      name: this.newTagName()
    }
    this.tagService.createTag(newTag).subscribe(() => {
        this.tags.set([...this.tags(), newTag])
        this.newTagName.set('')
      }
    )
  }
}
