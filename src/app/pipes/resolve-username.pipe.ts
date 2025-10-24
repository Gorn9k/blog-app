import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  standalone: true,
  name: 'resolveUsername'
})
export class ResolveUsernamePipe implements PipeTransform {

  transform(username: string | null | undefined): string {
    if (username && username.length)
      return username;
    return 'NoName';
  }

}
