import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  standalone: true,
  name: 'cutText'
})
export class CutTextPipe implements PipeTransform {

  transform(value: string, maxLength = 100): string {
    if (value.length > maxLength)
      return value.substring(0, maxLength) + '...'
    return value;
  }

}
