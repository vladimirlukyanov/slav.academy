import {getCollection, getEntry, type CollectionEntry} from 'astro:content';

export type Post = CollectionEntry<'blog'>;
export type Category = CollectionEntry<'categories'>;

/** All articles, newest first */
export async function get_posts(): Promise<Post[]> {
    return (await getCollection('blog')).sort(
        (a, b) => b.data.published_date.valueOf() - a.data.published_date.valueOf(),
    );
}

/** Visible categories in menu order (`order` in their front matter) */
export async function get_categories(): Promise<Category[]> {
    return (await getCollection('categories', (category) => !category.data.hidden)).sort(
        (a, b) => (a.data.order ?? 99) - (b.data.order ?? 99),
    );
}

/** Articles of one category, newest first */
export async function get_posts_in(category: string): Promise<Post[]> {
    return (await get_posts()).filter((post) => post.data.categories.some((ref) => ref.id === category));
}

/** The first category of an article: shown on its card */
export async function primary_category(post: Post): Promise<Category | undefined> {
    const ref = post.data.categories[0];
    return ref ? getEntry(ref) : undefined;
}

// Articles and categories share the top level: /slavic-languages/, /history/
export const post_url = (post: Post | string) => `/${typeof post === 'string' ? post : post.id}/`;
export const category_url = (category: Category | string) => `/${typeof category === 'string' ? category : category.id}/`;

/** "Dec 5, 2026": dates are stored as UTC midnight, so format them in UTC */
export const format_date = (date: Date) => date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
});
