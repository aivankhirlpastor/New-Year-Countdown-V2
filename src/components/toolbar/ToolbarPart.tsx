interface ToolbarPartProps {
    name: "string";
    children?: React.ReactNode | null;
    iconCover?: string;
    inputBased?: true,
    action?: () => void;
}

function Parts(props: ToolbarPartProps): React.JSX.Element {
    return (
        <div className="toolbar-pts">
            {/* children within the toolbar */}

            { props.children }
        </div>
    );
}

export default Parts;