class NYCWidgets extends HTMLElement {
    constructor() {
        super();
    }
}
class NycOrdinalBoxFrame extends HTMLElement {
    constructor() {
        super();
    }
}

class NycEditorBar extends HTMLElement {
    constructor() {
        super();
    }
}

customElements.define("nyc-widgets", NYCWidgets);
customElements.define("nyc-ordinals", NycOrdinalBoxFrame);
customElements.define("nyc-editor-bar", NycEditorBar);