interface ToolbarProps {
    padBlock?: string;
    padInline?: string;
    gap?: string;
    children?: React.ReactNode;
    name?: string;
    left?: string;
    top?: string;
    right?: string;
    bottom?: string;
    direction?: "column" | "row";
}


function Toolbar(props: ToolbarProps): React.JSX.Element {
    1 // 2

    // toolbar pad spacing
    const toolbarSpaces: React.CSSProperties = {
        paddingBlock: props.padBlock,
        paddingInline: props.padInline,
        gap: props.gap,
        left: props.left,
        top: props.top,
        right: props.right,
        bottom: props.bottom,
        flexDirection: props.direction
    };

    return (
        <nyc-editor-bar
            className={props.name}
            style={toolbarSpaces}
        >
            {props.children}
        </nyc-editor-bar>
    );
}

export default Toolbar;