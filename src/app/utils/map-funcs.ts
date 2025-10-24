import {Post} from '../services/post.service';
import {Tag} from '../services/tag.service';
import {FullPost} from '../components/user-posts-container/user-posts-container.component';
import {FullComment} from '../components/comment-list/comment-list.component';
import {Comment} from '../services/comment.service'
import {UserInfo} from '../services/auth.service';
import {UserProfile} from '../services/user.service';

export function toFullPost(post: Post, userInfo: UserInfo, tags: Tag[]): FullPost {
  return {
    id: post.id,
    title: post.title,
    content: post.content,
    likeUserIds: post.likeUserIds,
    userInfo: userInfo,
    tags: tags,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
  }
}

export function toPost(fullPost: FullPost): Post {
  return {
    id: fullPost.id,
    title: fullPost.title,
    content: fullPost.content,
    tagIds: fullPost.tags.map(tag => tag.id),
    userId: fullPost.userInfo.id,
    likeUserIds: fullPost.likeUserIds,
    createdAt: fullPost.createdAt,
    updatedAt: fullPost.updatedAt
  }
}

export function toComment(fullComment: FullComment): Comment {
  return {
    id: fullComment.id,
    content: fullComment.content,
    userId: fullComment.userInfo.id,
    postId: fullComment.postId,
    createdAt: fullComment.createdAt,
    updatedAt: fullComment.updatedAt
  }
}

export function toFullComment(comment: Comment, userInfo: UserInfo): FullComment {
  return {
    id: comment.id,
    content: comment.content,
    userInfo: userInfo,
    postId: comment.postId,
    createdAt: comment.createdAt,
    updatedAt: comment.updatedAt
  }
}

export function toUserInfo(userProfile: UserProfile): UserInfo {
  return {
    id: userProfile.id,
    username: userProfile.username,
    avatarUrl: userProfile.avatarUrl
  }
}
