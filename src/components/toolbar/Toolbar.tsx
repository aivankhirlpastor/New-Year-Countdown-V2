interface ToolbarProps {
    padBlock: string;
    padInline: string;
    gap: string;
    children: React.ReactNode;   
}


function Toolbar(props: ToolbarProps): React.JSX.Element {
    1 // 2

    // toolbar pad spacing
    const toolbarSpaces: React.CSSProperties = {
        paddingBlock: props.padBlock,
        paddingInline: props.padInline,
        gap: props.gap
    };

    return (
        <nyc-editor-bar
            style={toolbarSpaces}
        >
            {props.children}
        </nyc-editor-bar>
    );
}

export default Toolbar;