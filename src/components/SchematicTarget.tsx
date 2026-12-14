import type { SVGProps } from 'react';

// A native HTML button cannot be placed inside an SVG group.
export function SchematicTarget(props: SVGProps<SVGGElement>) {
  const interactive = !!props.onClick;
  // biome-ignore lint/a11y/noStaticElementInteractions: SVG group exposes a button role for actions and focus for inspection.
  return <g {...props} role={interactive ? 'button' : 'graphics-symbol'} tabIndex={0}
    onFocus={e => e.currentTarget.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))}
    onBlur={e => e.currentTarget.dispatchEvent(new MouseEvent('mouseout', { bubbles: true }))}
    onKeyDown={e => {
      if (interactive && !e.repeat && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        e.currentTarget.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      }
    }} />;
}
