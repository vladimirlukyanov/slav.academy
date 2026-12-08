import rss from '@astrojs/rss';
import {SITE_TITLE, SITE_DESCRIPTION} from '~/consts';
import {get_posts, post_url} from '~/lib/content';

export async function GET(context) {
  const posts = await get_posts();
  return rss({
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    site: context.site,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description ?? post.data.short_description,
      pubDate: post.data.published_date,
      link: post_url(post),
    })),
  });
}
