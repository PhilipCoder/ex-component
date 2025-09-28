import observeExAttributes from "../framework/dom/dom-observer.js";
import exElementWrapper from "../framework/base/ex-element-wrapper.js";

observeExAttributes(
    document.body, 
    (element) => {
        exElementWrapper(element);
        element.connectedCallback?.();
    },
    (element) => {
        element?.disconnectedCallback?.();
    },(element,name,value)=>{},(element,name,value)=>{}
)

export default customElements;