interface CtnProps {
    children?: React.ReactNode;
}

function ToolbarContainers({ children }: CtnProps): React.JSX.Element {
    return (
        <div id="toolbar-ctn">
            {children}
        </div>
    );
}

export default ToolbarContainers;