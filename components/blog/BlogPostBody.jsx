'use client';
/**
 * components/blog/BlogPostBody.jsx
 * Renders Sanity Portable Text - handles [Image: url] pattern from WP migration.
 */

import Image from 'next/image';
import Link from 'next/link';

function renderMark(mark, children) {
  switch (mark) {
    case 'strong':    return <strong>{children}</strong>;
    case 'em':        return <em>{children}</em>;
    case 'underline': return <u>{children}</u>;
    case 'code':      return <code className="bpb-inline-code">{children}</code>;
    default:          return <>{children}</>;
  }
}

function renderSpan(span, markDefs = []) {
  if (!span.marks || span.marks.length === 0) return span.text;
  let result = <>{span.text}</>;
  for (const mark of [...span.marks].reverse()) {
    const def = markDefs.find((d) => d._key === mark);
    if (def?.href) {
      const isExternal = def.href.startsWith('http');
      result = isExternal ? (
        <a href={def.href} target={def.blank ? '_blank' : undefined}
          rel={def.blank ? 'noopener noreferrer' : undefined}
          className="bpb-link">{result}</a>
      ) : (
        <Link href={def.href ?? '#'} className="bpb-link">{result}</Link>
      );
    } else {
      result = renderMark(mark, result);
    }
  }
  return result;
}

// Detect [Image: url] pattern from WP migration
function extractImageUrl(text) {
  const match = text?.match(/^\[Image:\s*(https?:\/\/[^\]]+)\]$/);
  return match ? match[1] : null;
}

function renderBlock(block, i) {
  const { style = 'normal', children = [], markDefs = [] } = block;

  // Check if entire block is an image placeholder
  if (children.length === 1) {
    const imgUrl = extractImageUrl(children[0]?.text);
    if (imgUrl) {
      return (
        <figure key={i} className="bpb-figure">
          <img
            src={imgUrl}
            alt=""
            style={{ width: '100%', height: 'auto', borderRadius: 8, display: 'block' }}
            loading="lazy"
          />
        </figure>
      );
    }
  }

  const content = children.map((span, j) => (
    <span key={j}>{renderSpan(span, markDefs)}</span>
  ));

  switch (style) {
    case 'h2':         return <h2  key={i} className="bpb-h2">{content}</h2>;
    case 'h3':         return <h3  key={i} className="bpb-h3">{content}</h3>;
    case 'h4':         return <h4  key={i} className="bpb-h4">{content}</h4>;
    case 'blockquote': return <blockquote key={i} className="bpb-quote">{content}</blockquote>;
    default:           return <p   key={i} className="bpb-p">{content}</p>;
  }
}

function groupBlocks(blocks) {
  const groups = [];
  let currentList = null;
  for (const block of blocks) {
    if (block.listItem) {
      if (!currentList || currentList.type !== block.listItem) {
        currentList = { type: block.listItem, items: [] };
        groups.push({ kind: 'list', list: currentList });
      }
      currentList.items.push(block);
    } else {
      currentList = null;
      groups.push({ kind: 'block', block });
    }
  }
  return groups;
}

export default function BlogPostBody({ body }) {
  if (!body || body.length === 0) {
    return (
      <article className="bpb-article">
        <p className="bpb-p">No content yet.</p>
      </article>
    );
  }

  const groups = groupBlocks(body);

  return (
    <article className="bpb-article">
      {groups.map((group, i) => {
        if (group.kind === 'list') {
          const Tag = group.list.type === 'bullet' ? 'ul' : 'ol';
          return (
            <Tag key={i} className={`bpb-${group.list.type === 'bullet' ? 'ul' : 'ol'}`}>
              {group.list.items.map((item, j) => (
                <li key={j} className="bpb-li">
                  {renderBlock(item, j)}
                </li>
              ))}
            </Tag>
          );
        }

        const block = group.block;

        // Sanity native image block
        if (block._type === 'image' && block.asset) {
          return (
            <figure key={i} className="bpb-figure">
              <img
                src={block.alt || ''}
                alt={block.alt || ''}
                style={{ width: '100%', height: 'auto', borderRadius: 8 }}
                loading="lazy"
              />
              {block.caption && <figcaption className="bpb-caption">{block.caption}</figcaption>}
            </figure>
          );
        }

        return renderBlock(block, i);
      })}
    </article>
  );
}