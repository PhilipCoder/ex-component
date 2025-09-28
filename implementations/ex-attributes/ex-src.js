import exAttribute from "../../framework/base/ex-attribute.js";

class exSrc extends exAttribute {
    dataCallback(data) {
        this.element.src =data
    }
}

export default exSrc;