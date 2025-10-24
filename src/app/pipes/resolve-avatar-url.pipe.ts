import {Pipe, PipeTransform} from '@angular/core';

@Pipe({
  standalone: true,
  name: 'resolveAvatarUrl'
})
export class ResolveAvatarUrlPipe implements PipeTransform {

  transform(avatarUrl: string | null | undefined, defaultAvatarUrl = '/favicon.ico'): string {
    if (avatarUrl && avatarUrl.length) //some logic
      return avatarUrl;
    return defaultAvatarUrl;
  }

}
