---
title: Block Finder
toc: true
---

Block Finder answers a question WordPress doesn't: **where is this block used?** Pick any core or custom block and it searches posts, patterns, templates, template parts and widgets. For each match you get the number of uses, how many of those are nested inside other blocks, and a link to edit it.

It's built for anyone who looks after a block-based site:

- **Before you remove a plugin**, see which pages still use its blocks.
- **Before you change a block**, find every page you need to check.
- **During an audit**, export a list of every page that uses a block, its styles or its variations.
- **In CI or scripts**, use WP-CLI to fail a build when a deprecated block turns up.

## Requirements

| Requirement | Version |
| --- | --- |
| WordPress | 6.7 or later (tested up to 7.2) |
| PHP | 8.0 or later |
| Abilities API | WordPress 6.9 or later (optional) |

## Installation

1. In your dashboard, go to **Plugins → Add New**.
2. Search for “Block Finder”.
3. Install and activate it.

Or install it with WP-CLI:

```bash
wp plugin install block-finder --activate
```

The **Block Finder** widget then appears on the dashboard. You can drag it anywhere on the dashboard, or hide it from **Screen Options**.

## Finding a block

There are three ways in. All three run the same search.

### From the dashboard

The dashboard widget is the full search form:

1. **Block**: start typing to pick from every registered block, hidden blocks included.
2. **Search in**: pick the sources to look through (see [Where it looks](#where-it-looks)).
3. **Post type** and **Post status**: narrow the search.
4. Select **Find Block**.

Once you pick a block, a **Block style** menu appears if the block has registered styles. A **Block variation** menu appears if it has variations.

### From the editor

Select a block in the post or site editor, open its **More** menu (⋮) and choose **Find other uses of [block name]**. Results open in a modal, and edit links open in a new tab so you don't lose your place.

### From the command palette

Press <kbd>⌘K</kbd> (<kbd>Ctrl+K</kbd> on Windows) and run **Find block usage**. In the post and site editors this opens the same modal. Anywhere else in wp-admin, it takes you to the dashboard widget.

## Where it looks

| Source | What's searched | Notes |
| --- | --- | --- |
| Posts | Every public post type that supports the editor | Includes pages and custom post types |
| Patterns | Synced patterns you've created, plus registered patterns from themes and plugins | |
| Templates | Templates from the active theme and any you've edited | Block themes only. Requires the `edit_theme_options` capability |
| Template parts | Headers, footers and other parts | Block themes only. Requires the `edit_theme_options` capability |
| Widgets | Block widgets in sidebars | Classic themes only |
| Navigation | `wp_navigation` menus | REST API and WP-CLI only |

You only see results you're allowed to edit. An author who searches won't see other people's drafts.

## Narrowing a search

### Statuses and post types

By default it searches **published** content in **all post types**. Tick **Draft**, **Pending**, **Scheduled** or **Private** to include those too. Choose a post type to search only that type.

### Indirect uses

A block inside a synced pattern or template part shows up once, on the pattern or part itself. Tick **Include indirect uses** to also list every post and template that uses that pattern or part. This shows you where the block actually appears on the site.

### Styles and variations

- **Block style** finds only uses with a particular style, such as the Outline style of a Button. Choosing the default style also matches blocks with no style chosen.
- **Block variation** finds only uses of a particular variation, such as the YouTube variation of the Embed block.

Many core variations exist only in the editor and are never saved with the block, so there's nothing to search for. The variation menu lists only the variations that can be found.

### Wildcards and inactive plugins

The picker only knows about registered blocks, but you can also type a block name yourself:

- `my-plugin/my-block` finds a block even after its plugin has been deactivated. This is handy when a block shows as “unsupported” and you need to find every place it's used.
- `my-plugin/*` finds every block in a namespace at once.

## Reading the results

Results appear below the form in a table you can sort, filter and switch to a list view.

| Column | Meaning |
| --- | --- |
| Title | The post, pattern, template or widget the block was found in |
| Source | Posts, Patterns, Templates, Template parts or Widgets |
| Status | Published, Draft and so on |
| Uses | How many times the block appears |
| Nested | How many of those uses are inside another block |
| Location | Where each use sits, outermost first, for example *Group › Columns › Column* |

**Nested** counts uses that sit inside another block, such as a Paragraph inside a Group or Column. A use at the top level of the content isn't nested.

Each row has **Edit** and **View** actions. The download button exports the current results as a CSV file.

## WP-CLI

The same search is available as a WP-CLI command, for scripts, audits and CI.

```bash
wp block-finder search <block> [options]
```

| Option | Default | Description |
| --- | --- | --- |
| `--post-type=<slug>` | all | Search only this post type |
| `--post-status=<list>` | `publish` | Comma-separated: `publish`, `draft`, `pending`, `future`, `private` |
| `--sources=<list>` | `posts` | Comma-separated: `posts`, `patterns`, `templates`, `parts`, `navigation`, `widgets` |
| `--style=<slug>` | | Only uses with this block style |
| `--variation=<slug>` | | Only uses of this variation |
| `--attr=<list>` | | Only uses with these attribute values. Comma-separated `key=value` pairs; dot paths reach nested values, such as `layout.type=flex` |
| `--follow-references` | off | Also list posts and templates that use the block through a synced pattern or template part |
| `--filter=<all\|nested>` | `all` | `nested` keeps only results with nested uses |
| `--format=<format>` | `table` | `table`, `json`, `csv`, `count` or `ids` |
| `--fields=<list>` | | Columns to show: `id`, `title`, `source`, `status`, `count`, `nested`, `url` |

### Examples

Export every page that uses the Cover block:

```bash
wp block-finder search core/cover --post-type=page --format=csv > cover-blocks.csv
```

Fail a CI job if a deprecated block is still in use:

```bash
test "$(wp block-finder search my-plugin/old-hero --format=count)" -eq 0
```

Search everywhere, including drafts:

```bash
wp block-finder search core/table --sources=posts,templates,parts,patterns --post-status=publish,draft
```

Find every block from one plugin:

```bash
wp block-finder search 'my-plugin/*'
```

Find YouTube embeds and Outline buttons:

```bash
wp block-finder search core/embed --attr=providerNameSlug=youtube
wp block-finder search core/button --style=outline
```

Open every post with a nested Columns block:

```bash
wp block-finder search core/columns --filter=nested --format=ids | xargs -n1 wp post url
```

Include posts that use the block through a synced pattern:

```bash
wp block-finder search core/image --sources=posts,patterns --follow-references
```

## REST API

```http
GET /wp-json/block-finder/v2/usage?block=core/heading
```

Requests must be authenticated and need the `edit_posts` capability. Results are limited to content the current user can edit.

### Parameters

| Parameter | Default | Description |
| --- | --- | --- |
| `block` | (required) | Block name, such as `core/heading`, or a namespace wildcard, such as `my-plugin/*` |
| `sources` | `["posts"]` | Any of `posts`, `patterns`, `templates`, `parts`, `navigation`, `widgets` |
| `post_type` | all | A post type slug |
| `post_status` | `["publish"]` | Any of `publish`, `draft`, `pending`, `future`, `private` |
| `style` | | A block style slug. The default style also matches blocks with no style chosen |
| `variation` | | A variation name. Needs a specific block, not a wildcard |
| `attributes` | | Attribute values to match, such as `attributes[providerNameSlug]=youtube`. Dot paths reach nested values |
| `follow_references` | `false` | Also list posts and templates that use the block through a synced pattern or template part |
| `nested` | `false` | Only return results with nested uses |
| `search` | | Only return results whose title contains this text |
| `orderby` | `title` | `title` or `count` |
| `order` | `asc` | `asc` or `desc` |
| `page` | `1` | Page of results |
| `per_page` | `20` | Results per page |

The `X-WP-Total` and `X-WP-TotalPages` headers give the total number of results and pages. `_fields` works as it does on core endpoints.

### Response

```json
[
  {
    "id": 42,
    "title": "Sample Page",
    "source": "post",
    "post_type": "page",
    "status": "publish",
    "edit_link": "https://example.com/wp-admin/post.php?post=42&action=edit",
    "view_link": "https://example.com/sample-page/",
    "count": 5,
    "nested_count": 2,
    "instances": [
      {
        "block": { "name": "core/paragraph", "title": "Paragraph" },
        "depth": 0,
        "parent_chain": [],
        "via": null
      },
      {
        "block": { "name": "core/paragraph", "title": "Paragraph" },
        "depth": 2,
        "parent_chain": [
          { "name": "core/group", "title": "Group" },
          { "name": "core/columns", "title": "Columns" }
        ],
        "via": null
      }
    ]
  }
]
```

| Field | Description |
| --- | --- |
| `id` | Post ID for posts and synced patterns, `theme//slug` for templates and parts, the pattern name for registered patterns, `block-N` for widgets |
| `source` | `post`, `pattern`, `template`, `part`, `navigation` or `widget` |
| `count` | Total uses of the block |
| `nested_count` | Uses inside another block |
| `instances` | One entry per use: the `block`, its `depth` (0 at the top level), its `parent_chain` of ancestor blocks, outermost first, and `via`, the pattern, synced pattern, template part or navigation menu it was found in (`null` when it's directly in the content) |

Version 1 of the endpoint (`block-finder/v1/search`) was removed in 2.0.0.

## Abilities API

On WordPress 6.9 and later, Block Finder registers a read-only ability, `block-finder/find-block-usage` (shown as **Find block usage** in the Block Finder category). AI agents and other tools can call it through the Abilities API, or through the MCP adapter, to ask where a block is used. It takes the same arguments as the REST endpoint, returns one page of results with `total`, `total_pages`, `page` and `per_page`, and follows the same permission rules.

## Developer hooks

### `block_finder_sources`

Filters the sources searched for a block. It runs before each new search, not on cached results.

```php
// Never search templates.
add_filter( 'block_finder_sources', function ( $sources, $block ) {
    return array_diff( $sources, [ 'templates' ] );
}, 10, 2 );
```

You can also add your own source name here, then add its rows with `block_finder_results`.

### `block_finder_results`

Filters the results before they're cached and returned. Each row includes `block_instances`, a list with one entry per use.

```php
// Only keep results that use the block at least twice.
add_filter( 'block_finder_results', function ( $results, $block, $post_type, $post_status, $sources, $follow_references ) {
    return array_filter( $results, fn( $r ) => count( $r['block_instances'] ) >= 2 );
}, 10, 6 );
```

## Caching

Results are cached, so repeat searches are fast. The cache is cleared when a post, pattern, template or template part is saved, trashed or deleted, when widgets change, and when you switch themes or activate, deactivate or update plugins. You never need to clear it yourself. Uninstalling the plugin deletes all cached data.

## FAQ

### Does it find blocks inside synced patterns?

Yes. Include **Patterns** in the search to see the pattern itself. Tick **Include indirect uses** to also see every post that uses that pattern.

### Why can't I find a variation I can see in the editor?

Many core variations, such as most of the Group layouts, exist only in the editor. They aren't saved with the block, so the saved content doesn't record which one was used. Block Finder only lists variations it can actually find.

### Does it work with classic themes?

Yes. Templates and template parts are only searched on block themes, and widgets are only searched on classic themes. Posts and patterns work everywhere.

### Does it search custom post types?

Yes. Every public post type that supports the block editor is included. Choose one from **Post type** to search only that type.

### What does “nested” mean?

A nested use is one inside another block, such as a Heading inside a Group. The **Location** column shows the full path.

### What happens when I uninstall it?

Block Finder doesn't change your content. Uninstalling removes the plugin and its cached results, and nothing else.

## Upgrading to 2.x

- **2.0.1** fixes a fatal error in 2.0.0. Update if you're on 2.0.0.
- **2.0.0** requires WordPress 6.7 or later and removes the v1 REST endpoint. If you called `block-finder/v1/search`, move to [`block-finder/v2/usage`](#rest-api).
