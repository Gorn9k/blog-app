import {Pipe, PipeTransform} from '@angular/core';
import {Tag} from '../services/tag.service';

@Pipe({
  standalone: true,
  name: 'tagList'
})
export class TagListPipe implements PipeTransform {

  transform(tags: Tag[], separator = '; ') {
    return tags.map(tag => `#${tag.name}`).join(separator);
  }

}
