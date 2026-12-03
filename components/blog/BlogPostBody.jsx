'use client';
/**
 * components/blog/BlogPostBody.jsx
 * Renders Sanity Portable Text, including migrated [Image: url] lines
 * and native Sanity image blocks.
 */

import Image from 'next/image';
import Link from 'next/link';
import {
  DEFAULT_IMAGE_SIZE,
  blockImagePlaceholder,
  canUseNextImage,
  resolveAlt,
  sanityImageSource,
} from '@/lib/blog-images';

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

function BodyFigure({ src, alt, width, height, caption }) {
  const w = width || DEFAULT_IMAGE_SIZE.width;
  const h = height || DEFAULT_IMAGE_SIZE.height;
  const optimized = canUseNextImage(src);

  return (
    <figure className="bpb-figure">
      <div className="bpb-frame" style={{ aspectRatio: `${w} / ${h}` }}>
        {optimized ? (
          <Image
            src={src}
            alt={alt}
            fill
            sizes="(max-width: 900px) 100vw, 720px"
            className="bpb-img"
          />
        ) : (
          <img src={src} alt={alt} className="bpb-img" loading="lazy" decoding="async" />
        )}
      </div>
      {caption ? <figcaption className="bpb-caption">{caption}</figcaption> : null}
    </figure>
  );
}

function renderBlock(block, i, ctx) {
  const { style = 'normal', children = [], markDefs = [] } = block;
  const placeholder = blockImagePlaceholder(block);

  if (placeholder) {
    const measured = ctx.imageSizes?.[placeholder.url];
    return (
      <BodyFigure
        key={i}
        src={placeholder.url}
        alt={resolveAlt(placeholder.alt, ctx.imageAlt)}
        width={measured?.width}
        height={measured?.height}
      />
    );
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

export default function BlogPostBody({ body, imageAlt = '', imageSizes = {} }) {
  if (!body || body.length === 0) {
    return (
      <article className="bpb-article">
        <p className="bpb-p">No content yet.</p>
      </article>
    );
  }

  const groups = groupBlocks(body);
  const ctx = { imageAlt, imageSizes };

  return (
    <article className="bpb-article">
      {groups.map((group, i) => {
        if (group.kind === 'list') {
          const Tag = group.list.type === 'bullet' ? 'ul' : 'ol';
          return (
            <Tag key={i} className={`bpb-${group.list.type === 'bullet' ? 'ul' : 'ol'}`}>
              {group.list.items.map((item, j) => (
                <li key={j} className="bpb-li">
                  {renderBlock(item, j, ctx)}
                </li>
              ))}
            </Tag>
          );
        }

        const block = group.block;
        const native = sanityImageSource(block);
        if (native) {
          return (
            <BodyFigure
              key={i}
              src={native.src}
              alt={resolveAlt(native.alt, imageAlt)}
              width={native.width}
              height={native.height}
              caption={native.caption}
            />
          );
        }

        return renderBlock(block, i, ctx);
      })}
    </article>
  );
}