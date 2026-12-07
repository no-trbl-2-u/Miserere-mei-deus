/**
 * Images in a mounted tree that a screen reader would meet with no name and no
 * hide mark: the render-side twin of the source scan in
 * `state/__tests__/a11y-unlabelled.test.ts`. An image counts as named when it
 * carries a label, `accessible={false}`, `importantForAccessibility` or
 * `accessibilityElementsHidden`.
 *
 * Inputs: a rendered root (`screen.UNSAFE_root`, or a render result's).
 * Output: one line per unnamed image, empty when every image is named or hidden.
 */

type Node = { props: Record<string, unknown> | null; type?: unknown; parent?: Node | null };
type Props = Record<string, unknown>;
type Root = { findAll: (match: (n: Node) => boolean) => Node[] };

export function unnamedImages(root: Root): string[] {
    const named = (p: Props) =>
        p.accessible === false
        || p.importantForAccessibility !== undefined
        || p.accessibilityElementsHidden !== undefined
        || !!p.accessibilityLabel;
    return images(root).filter((p) => !named(p)).map((p) => String(p.testID ?? JSON.stringify(p.source)));
}

/** The props of every image the tree draws (its outermost element, not the wrappers inside it). */
export function images(root: Root): Props[] {
    const isImage = (n: Node | null | undefined): boolean =>
        !!n && typeof n.type !== 'string' && !!n.props && n.props.contentFit !== undefined && n.props.source !== undefined;
    // The image component wraps itself: keep the outermost element, the one the screen draws.
    return root.findAll((n) => isImage(n) && !isImage(n.parent)).map((n) => n.props as Props);
}

/** How many images the tree draws, so a test can show its scan saw some. */
export function imageCount(root: Root): number {
    return images(root).length;
}
